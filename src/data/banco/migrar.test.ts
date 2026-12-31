import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { criarRepositorios } from '../repositorios'
import type { Conexao } from './conexao'
import { conexaoDeTeste } from './conexao-de-teste'
import { migrar } from './migrar'
import { MIGRACOES } from './migracoes'

/** Um diário fictício como a primeira versão do app o deixou. Não mude: é o que estará nos aparelhos. */
const DIARIO_NA_VERSAO_1 = `
INSERT INTO perfil VALUES (1, 'Lia', '2_a_3');
INSERT INTO ajustes VALUES (1, 'outro_lugar', 'en-CA', 1);
INSERT INTO registro VALUES
  ('r1', 'sono', '2026-06-08', '07:30', '{"como":"acordou"}', NULL, '2026-06-08', '2026-06-08T11:31:00.000Z'),
  ('r2', 'momento_bom', '2026-06-09', '21:15', '{}', 'Fez uma ponte com dois livros.', '2026-06-09', '2026-06-10T01:16:00.000Z');
INSERT INTO pergunta VALUES ('p1', 'Quem pode nos orientar?', 1), ('p2', 'O que vale anotar?', 2);
INSERT INTO sessao VALUES ('s1', '2026-06-08', '2026-06-08T22:00:00.000Z');
INSERT INTO brincadeira_feita VALUES ('s1', 0, 'bolhas-no-ar'), ('s1', 2, 'flor-que-se-abre');
INSERT INTO sessao_em_andamento VALUES (1, '2026-06-09', '2026-06-09T22:00:00.000Z');
INSERT INTO etapa_em_andamento VALUES
  (1, 0, 'bolhas-no-ar', 'feita'), (1, 1, 'uma-torre-a-dois', 'a_fazer'), (1, 2, 'flor-que-se-abre', 'a_fazer');
INSERT INTO microaula_lida VALUES ('siga-a-curiosidade', '2026-06-09');
INSERT INTO ideia_de_hoje VALUES (1, 'siga-a-curiosidade', '2026-06-09');
`

/** Refaz a tabela que as outras apontam, o caso em que o SQLite mais facilmente perde dados. */
const REFAZER_SESSAO = `
CREATE TABLE sessao_nova (
  id TEXT PRIMARY KEY NOT NULL,
  dia TEXT NOT NULL,
  comecou_em TEXT NOT NULL,
  campo_novo TEXT
) STRICT;
INSERT INTO sessao_nova SELECT *, NULL FROM sessao;
DROP TABLE sessao;
ALTER TABLE sessao_nova RENAME TO sessao;
`

const TABELAS = [
  'perfil',
  'ajustes',
  'registro',
  'pergunta',
  'sessao',
  'brincadeira_feita',
  'sessao_em_andamento',
  'etapa_em_andamento',
  'microaula_lida',
  'ideia_de_hoje',
]

async function diarioNaVersao1(conexao: Conexao = conexaoDeTeste()) {
  await migrar(conexao, MIGRACOES.slice(0, 1))
  await conexao.execAsync(DIARIO_NA_VERSAO_1)
  return conexao
}

const retrato = (conexao: Conexao) =>
  Promise.all(TABELAS.map((tabela) => conexao.getAllAsync(`SELECT * FROM ${tabela}`, [])))
const versao = (conexao: Conexao) => conexao.getFirstAsync('PRAGMA user_version', [])

/** Confere pelos repositórios, que é como as telas leem. */
async function esperaDiarioInteiro(conexao: Conexao) {
  const r = criarRepositorios(conexao, {
    novoId: () => 'novo',
    agora: () => new Date(2026, 5, 9, 12),
  })
  expect(await r.perfil.ler()).toEqual({ apelido: 'Lia', faixa: '2_a_3' })
  expect(await r.ajustes.ler()).toEqual({
    regiao: 'outro_lugar',
    idiomaDoDocumento: 'en-CA',
    som: true,
  })
  expect(await r.registros.listar()).toMatchObject([
    { id: 'r2', dia: '2026-06-09', hora: '21:15', observacao: 'Fez uma ponte com dois livros.' },
    { id: 'r1', dia: '2026-06-08', detalhes: { como: 'acordou' }, observacao: null },
  ])
  expect((await r.perguntas.listar()).map(({ id }) => id)).toEqual(['p1', 'p2'])
  expect(await r.sessoes.listar()).toEqual([
    { id: 's1', dia: '2026-06-08', brincadeiras: ['bolhas-no-ar', 'flor-que-se-abre'] },
  ])
  expect(await r.sessoes.emAndamento()).toMatchObject({ dia: '2026-06-09', daVez: 1 })
  expect(await r.microaulas.leituras()).toHaveLength(1)
  expect(await r.microaulas.ideiaDeHoje()).toBe('siga-a-curiosidade')
}

it('cria o banco vazio na versão atual, com as chaves estrangeiras ligadas', async () => {
  const conexao = conexaoDeTeste()
  expect(await migrar(conexao)).toBe('pronto')
  expect(await versao(conexao)).toEqual({ user_version: MIGRACOES.length })
  expect(await conexao.getFirstAsync('PRAGMA foreign_keys', [])).toEqual({ foreign_keys: 1 })
  expect((await retrato(conexao)).flat()).toEqual([])
})

// Passa por todas as migrações, inclusive as que ainda vão existir.
it('fechar, atualizar e reabrir preserva tudo', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'focusfoxfun-'))
  const arquivo = join(pasta, 'diario.db')
  try {
    const antiga = conexaoDeTeste(arquivo)
    await diarioNaVersao1(antiga)
    await antiga.closeAsync()

    // A primeira volta atualiza, e a segunda só reabre.
    for (let volta = 0; volta < 2; volta++) {
      const conexao = conexaoDeTeste(arquivo)
      await migrar(conexao)
      await esperaDiarioInteiro(conexao)
      await conexao.closeAsync()
    }
  } finally {
    rmSync(pasta, { recursive: true })
  }
})

it('uma migração que refaz a tabela das sessões mantém as brincadeiras de cada uma', async () => {
  const conexao = await diarioNaVersao1()
  const antes = await retrato(conexao)

  expect(await migrar(conexao, [MIGRACOES[0]!, REFAZER_SESSAO])).toBe('pronto')

  const sessoes = (antes[4] as object[]).map((linha) => ({ ...linha, campo_novo: null }))
  expect(await retrato(conexao)).toEqual(antes.with(4, sessoes))
  expect(await versao(conexao)).toEqual({ user_version: 2 })
  // As brincadeiras continuam presas à tabela nova.
  await conexao.runAsync('DELETE FROM sessao', [])
  expect(await conexao.getAllAsync('SELECT * FROM brincadeira_feita', [])).toEqual([])
})

it.each([
  ['um erro no meio', "UPDATE registro SET observacao = 'trocada'; SELECT * FROM nao_existe;"],
  ['uma ligação quebrada', 'DELETE FROM sessao;'],
])('uma migração com %s não muda nada, e a próxima tentativa funciona', async (_caso, sql) => {
  const conexao = await diarioNaVersao1()
  const antes = await retrato(conexao)

  await expect(migrar(conexao, [MIGRACOES[0]!, sql])).rejects.toThrow()

  expect(await retrato(conexao)).toEqual(antes)
  expect(await versao(conexao)).toEqual({ user_version: 1 })
  expect(await migrar(conexao, [MIGRACOES[0]!, REFAZER_SESSAO])).toBe('pronto')
})

it('não mexe em um banco feito por um app mais novo', async () => {
  const conexao = await diarioNaVersao1()
  await conexao.execAsync(`PRAGMA user_version = ${MIGRACOES.length + 1}`)
  const antes = await retrato(conexao)
  expect(await migrar(conexao)).toBe('mais-novo')
  expect(await retrato(conexao)).toEqual(antes)
})

async function colunas() {
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  return conexao.getAllAsync<{ tabela: string; coluna: string; tipo: string }>(
    `SELECT t.name AS tabela, c.name AS coluna, c.type AS tipo
     FROM pragma_table_list t JOIN pragma_table_info(t.name) c
     WHERE t.schema = 'main' AND t.type = 'table' AND t.name NOT LIKE 'sqlite_%'
     ORDER BY t.name, c.cid`,
    [],
  )
}

const caminhos = async () => (await colunas()).map(({ tabela, coluna }) => `${tabela}.${coluna}`)

describe('o que não entra no banco', () => {
  it('nenhuma coluna guarda pontuação ou análise', async () => {
    const proibido =
      /ponto|pontu|score|nota|nivel|media|total|progress|desempenho|evolu|sequencia|meta|premio|estrela|avalia|analis|risco|alerta|gravidade|intensidade/
    expect((await caminhos()).filter((caminho) => proibido.test(caminho))).toEqual([])
    // Uma pontuação com outro nome ainda seria um número. Um número novo precisa ser explicado aqui.
    const numeros = (await colunas()).filter(({ tipo }) => tipo !== 'TEXT')
    expect(numeros.map(({ tabela, coluna }) => `${tabela}.${coluna}`)).toEqual([
      'ajustes.unica',
      'ajustes.som',
      'brincadeira_feita.posicao',
      'etapa_em_andamento.sessao',
      'etapa_em_andamento.posicao',
      'ideia_de_hoje.unica',
      'perfil.unica',
      'pergunta.ordem',
      'sessao_em_andamento.unica',
    ])
  })

  it('não há campo para diagnóstico, nome completo nem data de nascimento', async () => {
    const proibido = /nome|nasc|idade$|diag|laudo|foto|email|telefone/
    expect((await caminhos()).filter((caminho) => proibido.test(caminho))).toEqual([])
  })
})

it('o diagrama do banco tem as mesmas tabelas e colunas', async () => {
  const diagrama = readFileSync(
    new URL('../../../docs/diagrams/database.md', import.meta.url),
    'utf8',
  )
  const noDiagrama = [...diagrama.matchAll(/^ {4}([A-Z_]+) \{\n([^}]*)\}/gm)].flatMap(
    ([, tabela, corpo]) =>
      corpo!
        .trim()
        .split('\n')
        .map((linha) => `${tabela!.toLowerCase()}.${linha.trim().split(' ')[1]}`),
  )
  expect(noDiagrama.sort()).toEqual((await caminhos()).sort())
})
