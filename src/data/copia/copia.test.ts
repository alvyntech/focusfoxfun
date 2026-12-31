import { scrypt } from 'react-native-quick-crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { FalhaDaCopia } from '@/domain/copia'
import type { Conexao } from '../banco/conexao'
import { conexaoDeTeste } from '../banco/conexao-de-teste'
import { migrar } from '../banco/migrar'
import { MIGRACOES } from '../banco/migracoes'
import { criarRepositorios } from '../repositorios'
import { abrir, fechar } from './cifra'
import { abrirCopia, criarCopia } from './copia'
import { conferirDados, lerDados, resumirDados, trocarDados } from './dados'

// A cifra continua de verdade. Só dá para saber se a derivação, que é a parte cara, foi chamada.
vi.mock('react-native-quick-crypto', async (original) => {
  const biblioteca = await original<typeof import('node:crypto')>()
  return { ...biblioteca, scrypt: vi.fn(biblioteca.scrypt) }
})

const SENHA = 'girafa azul no telhado'
const AGORA = new Date('2026-03-10T15:00:00.000Z')
const abrirMemoria = async () => conexaoDeTeste()

let origem: Conexao
/** Outro aparelho, com dados fictícios diferentes. */
let destino: Conexao

async function novoBanco(prefixo: string) {
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  return {
    conexao,
    ...criarRepositorios(conexao, { novoId: () => `${prefixo}${++ultimo}`, agora: () => AGORA }),
  }
}

/** Pelo menos uma linha em cada tabela. */
async function dadosDoLeo() {
  const { conexao, perfil, ajustes, registros, perguntas, sessoes, microaulas } =
    await novoBanco('leo-')
  await perfil.guardar({ apelido: 'Léo', faixa: '4_a_5' })
  await ajustes.mudar({ regiao: 'outro_lugar', idiomaDoDocumento: 'en-CA', som: true })
  const semObservacao = { detalhes: {}, observacao: null }
  // Na mesma hora e criados no mesmo instante: só a ordem no banco diz qual veio antes.
  await registros.criar({ tema: 'sono', dia: '2026-03-02', hora: '07:10', ...semObservacao })
  await registros.criar({ tema: 'banheiro', dia: '2026-03-02', hora: '07:10', ...semObservacao })
  await registros.criar({
    ...{ tema: 'momento_dificil', dia: '2026-03-06', hora: '18:00' },
    detalhes: { contexto: 'barulho' },
    observacao: "O alarme tocou 🔔.\n“Para”, pediu'; DROP TABLE registro; --",
  })
  await perguntas.criar('Quem pode orientar a família?')
  await sessoes.comecar(['bolhas', 'tambor', 'livro'])
  await sessoes.marcar(0, 'feita')
  await sessoes.marcar(1, 'pulada')
  await sessoes.marcar(2, 'feita')
  await sessoes.comecar(['chuva', 'sol', 'flor'])
  await sessoes.marcar(0, 'feita')
  await microaulas.marcarLida('uma')
  await microaulas.tentarHoje('outra')
  return conexao
}

async function dadosDaBia() {
  const { conexao, perfil, registros } = await novoBanco('bia-')
  await perfil.guardar({ apelido: null, faixa: 'abaixo_de_2' })
  await registros.criar({
    ...{ tema: 'momento_bom', dia: '2026-03-09', hora: '10:00' },
    ...{ detalhes: {}, observacao: 'Riu com as bolhas.' },
  })
  return conexao
}

/** Todas as linhas de todas as tabelas, na ordem do banco. */
async function retrato(conexao: Conexao) {
  const tabelas = await conexao.getAllAsync<{ name: string }>(
    "SELECT name FROM pragma_table_list WHERE schema = 'main' AND type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    [],
  )
  const linhas = tabelas.map(async ({ name }) => [
    name,
    await conexao.getAllAsync(`SELECT rowid, * FROM ${name}`, []),
  ])
  return Object.fromEntries(await Promise.all(linhas)) as Record<string, unknown[]>
}

const falha = (motivo: FalhaDaCopia) =>
  expect.objectContaining({ name: 'CopiaInvalida', falha: motivo })

beforeEach(async () => {
  origem = await dadosDoLeo()
  destino = await dadosDaBia()
})

it('leva tudo para outro aparelho, com as ligações e a ordem, e não junta com o que havia lá', async () => {
  const arquivo = await criarCopia(origem, SENHA, AGORA)
  const antes = await retrato(destino)

  const copia = await abrirCopia(arquivo, SENHA, abrirMemoria)
  expect(copia).toMatchObject({
    criadaEm: AGORA.toISOString(),
    resumo: {
      apelido: 'Léo',
      faixa: '4_a_5',
      registros: 3,
      perguntas: 1,
      sessoes: 1,
      microaulas: 2,
    },
  })
  // Conferir não troca nada.
  expect(await retrato(destino)).toEqual(antes)

  await trocarDados(destino, copia)
  expect(await retrato(destino)).toEqual(await retrato(origem))
  const vazias = Object.entries(await retrato(origem)).filter(([, linhas]) => linhas.length === 0)
  expect(vazias).toEqual([])
  // As chaves estrangeiras continuam ligadas depois da troca.
  await expect(
    destino.runAsync("INSERT INTO brincadeira_feita VALUES ('nenhuma', 0, 'x')", []),
  ).rejects.toThrow('FOREIGN KEY')
})

it('restaura em um aparelho que ainda não tem perfil', async () => {
  const { conexao: vazio } = await novoBanco('x-')
  expect(await resumirDados(vazio)).toBeNull()
  const arquivo = await criarCopia(origem, SENHA, AGORA)
  await trocarDados(vazio, await abrirCopia(arquivo, SENHA, abrirMemoria))
  expect(await retrato(vazio)).toEqual(await retrato(origem))
})

it('o arquivo não mostra o apelido nem o que foi escrito', async () => {
  const arquivo = Buffer.from(await criarCopia(origem, SENHA, AGORA))
  const claro = await lerDados(origem, AGORA)
  for (const trecho of ['Léo', 'O alarme tocou', 'barulho', 'registro', 'criadaEm', '2026']) {
    expect(claro).toContain(trecho)
    for (const codificacao of ['utf8', 'utf16le'] as const) {
      expect(arquivo.includes(Buffer.from(trecho, codificacao))).toBe(false)
    }
  }
  expect(arquivo.includes(SENHA)).toBe(false)
})

it('duas cópias iguais saem diferentes', async () => {
  const conteudo = new Uint8Array(64)
  const [a, b] = await Promise.all([fechar(conteudo, SENHA), fechar(conteudo, SENHA)])
  expect(Buffer.from(a).subarray(10, 38)).not.toEqual(Buffer.from(b).subarray(10, 38))
  expect(Buffer.from(a).subarray(42)).not.toEqual(Buffer.from(b).subarray(42))
})

it('a senha com acento abre, venha ele junto ou separado da letra', async () => {
  const arquivo = await fechar(new Uint8Array([1, 2, 3]), 'maçã no telhado'.normalize('NFD'))
  expect([...(await abrir(arquivo, 'maçã no telhado'.normalize('NFC')))]).toEqual([1, 2, 3])
})

describe('uma cópia que não serve', () => {
  let arquivo: Uint8Array
  beforeEach(async () => {
    arquivo = await criarCopia(origem, SENHA, AGORA)
  })

  const recusar = async (copia: Uint8Array, senha: string, motivo: FalhaDaCopia) => {
    const antes = await retrato(destino)
    await expect(abrirCopia(copia, senha, abrirMemoria)).rejects.toEqual(falha(motivo))
    expect(await retrato(destino)).toEqual(antes)
  }
  const mudar = (posicao: number, valor: (byte: number) => number) => {
    const mudado = arquivo.slice()
    mudado[posicao] = valor(mudado.at(posicao)!)
    return mudado
  }

  it.each(['girafa azul no telhadO', 'girafa azul no telhado ', ''])(
    'com a senha errada “%s”',
    (senha) => recusar(arquivo, senha, 'nao-abre'),
  )

  it('cortada em qualquer ponto', async () => {
    for (const tamanho of [7, 10, 41, 42, 43, 200, arquivo.length - 16, arquivo.length - 1]) {
      await recusar(arquivo.slice(0, tamanho), SENHA, 'incompleta')
    }
  })

  it.each([
    ['o custo', 7],
    ['a memória repetida', 9],
    ['o sal', 10],
    ['o vetor', 37],
    ['o começo do conteúdo', 42],
    ['o meio do conteúdo', 300],
  ])('com %s alterado', (_parte, posicao) => {
    const troca = posicao === 7 ? () => 15 : posicao === 9 ? () => 1 : (byte: number) => byte ^ 1
    return recusar(mudar(posicao, troca), SENHA, 'nao-abre')
  })

  it('com o selo alterado', () =>
    recusar(
      mudar(arquivo.length - 1, (byte) => byte ^ 1),
      SENHA,
      'nao-abre',
    ))

  it('com bytes a mais no fim', () => recusar(new Uint8Array([...arquivo, 0]), SENHA, 'danificada'))

  it.each([
    ['memória demais', 7, 30],
    ['memória de menos', 7, 1],
    ['r diferente', 8, 255],
    ['repetições demais', 9, 255],
    ['nenhuma repetição', 9, 0],
  ])('que pede %s, sem gastar tempo com ela', async (_caso, posicao, valor) => {
    vi.mocked(scrypt).mockClear()
    await expect(
      abrir(
        mudar(posicao, () => valor),
        SENHA,
      ),
    ).rejects.toEqual(falha('danificada'))
    expect(scrypt).not.toHaveBeenCalled()

    // O mesmo caminho, com o custo certo, passa pela derivação.
    await abrir(arquivo, SENHA)
    expect(scrypt).toHaveBeenCalledOnce()
  })

  it('feita em um formato futuro', async () => {
    await recusar(
      mudar(6, () => 2),
      SENHA,
      'mais-nova',
    )
    // Um formato novo pode ter um cabeçalho menor que o de hoje.
    await recusar(mudar(6, () => 2).slice(0, 20), SENHA, 'mais-nova')
  })

  it('que é outro arquivo', async () => {
    await recusar(new Uint8Array(), SENHA, 'nao-e-copia')
    await recusar(new TextEncoder().encode('%PDF-1.7 '.repeat(20)), SENHA, 'nao-e-copia')
  })
})

describe('o conteúdo, depois de decifrado', () => {
  type Mudanca = (conteudo: { versao: unknown; criadaEm: unknown; tabelas: any }) => void
  const com = async (mudanca: Mudanca) => {
    const conteudo = JSON.parse(await lerDados(origem, AGORA))
    mudanca(conteudo)
    return JSON.stringify(conteudo)
  }

  it.each<[string, Mudanca]>([
    ['sem versão', (c) => delete c.versao],
    ['sem data', (c) => delete c.criadaEm],
    ['sem tabelas', (c) => delete c.tabelas],
    ['sem uma tabela', (c) => delete c.tabelas.pergunta],
    ['com uma tabela a mais', (c) => (c.tabelas['perfil; DROP TABLE perfil'] = [])],
    ['sem perfil', (c) => (c.tabelas.perfil = [])],
    ['sem uma coluna', (c) => delete c.tabelas.registro[0].observacao],
    ['com uma coluna a mais', (c) => (c.tabelas.registro[0].outra = 'x')],
    ['com um tema que não existe', (c) => (c.tabelas.registro[0].tema = 'birra')],
    ['com um detalhe que não existe', (c) => (c.tabelas.registro[0].detalhes = '{"nota":"5"}')],
    ['com uma data que não existe', (c) => (c.tabelas.registro[0].dia = '2026-02-30')],
    ['com uma hora que não existe', (c) => (c.tabelas.registro[0].hora = '25:00')],
    ['com um dia de uso ilegível', (c) => (c.tabelas.microaula_lida[0].dia = 'ontem')],
    ['com um registro repetido', (c) => c.tabelas.registro.push(c.tabelas.registro[0])],
    ['com uma pergunta vazia', (c) => (c.tabelas.pergunta[0].texto = ' ')],
    ['com uma ligação quebrada', (c) => (c.tabelas.sessao = [])],
    ['com a sessão aberta sem uma etapa', (c) => c.tabelas.etapa_em_andamento.pop()],
    [
      'com a sessão aberta sem nada a fazer',
      (c) => c.tabelas.etapa_em_andamento.forEach((etapa: any) => (etapa.situacao = 'feita')),
    ],
    ['com uma região que não existe', (c) => (c.tabelas.ajustes[0].regiao = 'lua')],
    ['com o apelido longo demais', (c) => (c.tabelas.perfil[0].apelido = 'a'.repeat(19))],
    ['com dois perfis', (c) => c.tabelas.perfil.push({ ...c.tabelas.perfil[0], unica: 2 })],
  ])('%s, é recusado sem dizer o que havia nele', async (_caso, mudanca) => {
    await expect(conferirDados(await com(mudanca), abrirMemoria)).rejects.toEqual(
      falha('danificada'),
    )
  })

  it('que não é JSON é recusado', () =>
    expect(conferirDados('Léo', abrirMemoria)).rejects.toEqual(falha('danificada')))

  it('de um banco mais novo pede para atualizar o app', async () => {
    const texto = await com((c) => (c.versao = MIGRACOES.length + 1))
    await expect(conferirDados(texto, abrirMemoria)).rejects.toEqual(falha('mais-nova'))
  })

  it('de um banco mais antigo passa pelas migrações que faltam', async () => {
    const texto = await lerDados(origem, AGORA)
    const migracoes = [
      ...MIGRACOES,
      "ALTER TABLE pergunta ADD COLUMN cor TEXT NOT NULL DEFAULT 'azul'; CREATE TABLE nova (id TEXT) STRICT;",
    ]
    const { tabelas } = await conferirDados(texto, abrirMemoria, migracoes)
    expect(tabelas.pergunta).toMatchObject([{ cor: 'azul' }])
    expect(tabelas.nova).toEqual([])

    const { conexao: atualizado } = await novoBanco('x-')
    await migrar(atualizado, migracoes)
    await trocarDados(atualizado, await conferirDados(texto, abrirMemoria, migracoes))
    expect(await atualizado.getAllAsync('SELECT texto, cor FROM pergunta', [])).toEqual([
      { texto: 'Quem pode orientar a família?', cor: 'azul' },
    ])
  })
})

it.each(['DELETE ON registro', 'INSERT ON perfil', 'INSERT ON brincadeira_feita'])(
  'se a troca falhar em %s, o que está no aparelho continua inteiro',
  async (momento) => {
    const antes = await retrato(destino)
    const copia = await conferirDados(await lerDados(origem, AGORA), abrirMemoria)
    await destino.execAsync(
      `CREATE TRIGGER falha AFTER ${momento} BEGIN SELECT RAISE(ABORT, 'disco cheio'); END`,
    )
    await expect(trocarDados(destino, copia)).rejects.toThrow('disco cheio')
    expect(await retrato(destino)).toEqual(antes)

    await destino.execAsync('DROP TRIGGER falha')
    await trocarDados(destino, copia)
    expect((await resumirDados(destino))?.apelido).toBe('Léo')
  },
)

it('se a ligação só quebrar no fim, o que está no aparelho continua inteiro', async () => {
  const antes = await retrato(destino)
  const copia = await conferirDados(await lerDados(origem, AGORA), abrirMemoria)
  copia.tabelas.sessao = []
  await expect(trocarDados(destino, copia)).rejects.toThrow('FOREIGN KEY')
  expect(await retrato(destino)).toEqual(antes)
})

it('todas as colunas do banco cabem em JSON', async () => {
  // Um BLOB viraria um objeto, e a falha só apareceria ao restaurar.
  const tipos = await origem.getAllAsync<{ type: string }>(
    `SELECT DISTINCT c.type FROM pragma_table_list t JOIN pragma_table_info(t.name) c
     WHERE t.schema = 'main' AND t.type = 'table' AND t.name NOT LIKE 'sqlite_%'`,
    [],
  )
  expect(tipos.map(({ type }) => type).sort()).toEqual(['INTEGER', 'TEXT'])
})
