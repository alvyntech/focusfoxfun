import { expect, it } from 'vitest'

import type { Conexao, Valor } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios } from '@/data/repositorios'
import { PREFERENCIAS_PADRAO, type Preferencias } from '@/domain/preferencias'
import { montarArquivo } from '@/features/exportar/montarArquivo'

// Uma família fictícia com uma linha em cada tabela, na ordem em que podem ser escritas. Cada coluna traz o
// valor guardado e o que precisa aparecer no arquivo. Os valores são todos diferentes entre si: achar um
// prova que aquela coluna foi, e não outra parecida.
const AMOSTRAS: Record<string, Record<string, [valor: Valor, noArquivo: string]>> = {
  perfil: { apelido: ['Lia', '"Apelido": "Lia"'], faixa: ['abaixo_de_2', 'Menos de 2 anos'] },
  ajustes: {
    regiao: ['outro_lugar', '"Região dos contatos de ajuda": "Outro lugar"'],
    idioma_do_documento: ['en-CA', '"Idioma do resumo": "English (Canada)"'],
    som: [1, '"Som": "Sim"'],
  },
  registro: {
    tema: ['alimentacao', '"Tema": "Alimentação"'],
    dia: ['2021-01-02', '"Dia": "2021-01-02"'],
    hora: ['07:31', '"Hora": "07:31"'],
    detalhes: ['{"como":"provou"}', '"Provou"'],
    observacao: ['Fez uma ponte com dois livros.', 'Fez uma ponte com dois livros.'],
    escrito_no_dia: ['2021-01-03', '"Dia em que foi escrito": "2021-01-03"'],
    criado_em: ['2021-01-03T01:00:00.000Z', '"Criado em (UTC)": "2021-01-03T01:00:00.000Z"'],
  },
  pergunta: { texto: ['Quem pode nos orientar?', 'Quem pode nos orientar?'] },
  sessao: {
    dia: ['2020-02-04', '"Dia": "2020-02-04"'],
    comecou_em: ['2020-02-04T12:00:00.000Z', '"Começou em (UTC)": "2020-02-04T12:00:00.000Z"'],
  },
  // Um código que o catálogo não tem mais sai como está.
  brincadeira_feita: { brincadeira: ['brincadeira-retirada', '"brincadeira-retirada"'] },
  sessao_em_andamento: {
    dia: ['2021-06-05', '"Dia": "2021-06-05"'],
    comecou_em: ['2021-06-05T12:00:00.000Z', '"Começou em (UTC)": "2021-06-05T12:00:00.000Z"'],
  },
  etapa_em_andamento: {
    brincadeira: ['outra-retirada', '"Brincadeira": "outra-retirada"'],
    situacao: ['pulada', '"Situação": "Pulada"'],
  },
  microaula_lida: {
    microaula: ['microaula-retirada', '"Microaula": "microaula-retirada"'],
    dia: ['2021-03-06', '"Dia": "2021-03-06"'],
  },
  ideia_de_hoje: {
    microaula: ['ideia-retirada', '"Microaula": "ideia-retirada"'],
    dia: ['2021-06-07', '"Dia": "2021-06-07"'],
  },
}

/** O que não vai: ids e posições que o app usa para ligar e ordenar linhas. A família não os escreveu. */
const SO_DO_APP: Record<string, Record<string, Valor>> = {
  perfil: { unica: 1 },
  ajustes: { unica: 1 },
  registro: { id: 'r1' },
  pergunta: { id: 'p1', ordem: 1 },
  sessao: { id: 's1' },
  brincadeira_feita: { sessao_id: 's1', posicao: 2 },
  sessao_em_andamento: { unica: 1 },
  etapa_em_andamento: { sessao: 1, posicao: 0 },
  microaula_lida: {},
  ideia_de_hoje: { unica: 1 },
}

const PREFERENCIAS: { [Campo in keyof Preferencias]: [Preferencias[Campo], string] } = {
  idioma: ['pt-BR', '"Idioma do app": "Português (Brasil)"'],
  tema: ['escuro', '"Aparência": "Escuro"'],
  movimento: ['reduzido', '"Animações": "Reduzidas"'],
  textoMaior: [true, '"Texto maior": "Sim"'],
}

const HOJE = new Date(2021, 5, 7, 12)
const escolhidas = Object.fromEntries(
  Object.entries(PREFERENCIAS).map(([campo, [valor]]) => [campo, valor]),
) as Preferencias

async function familia(): Promise<Conexao> {
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  for (const [tabela, amostras] of Object.entries(AMOSTRAS)) {
    const linha = {
      ...SO_DO_APP[tabela],
      ...Object.fromEntries(Object.entries(amostras).map(([coluna, [valor]]) => [coluna, valor])),
    }
    const colunas = Object.keys(linha)
    await conexao.runAsync(
      `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${colunas.map(() => '?').join(', ')})`,
      Object.values(linha),
    )
  }
  return conexao
}

async function exportar(conexao: Conexao, preferencias = escolhidas) {
  const { exportacao } = criarRepositorios(conexao, { novoId: () => 'id', agora: () => HOJE })
  return montarArquivo(await exportacao.ler(), preferencias, 'pt-BR', HOJE)
}

// Uma tabela ou coluna nova cai aqui. Leve-a ao arquivo e ponha a amostra em AMOSTRAS. Em SO_DO_APP, só o
// que não diz nada da família.
it('toda tabela e coluna do banco tem uma amostra ou um motivo para não ir', async () => {
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  const noBanco = await conexao.getAllAsync<{ caminho: string }>(
    `SELECT t.name || '.' || c.name AS caminho
     FROM pragma_table_list t JOIN pragma_table_info(t.name) c
     WHERE t.schema = 'main' AND t.type = 'table' AND t.name NOT LIKE 'sqlite_%'`,
    [],
  )
  const caminhos = (tabelas: Record<string, object>) =>
    Object.entries(tabelas).flatMap(([tabela, colunas]) =>
      Object.keys(colunas).map((coluna) => `${tabela}.${coluna}`),
    )
  expect([...caminhos(AMOSTRAS), ...caminhos(SO_DO_APP)].sort()).toEqual(
    noBanco.map(({ caminho }) => caminho).sort(),
  )
  expect(Object.keys(PREFERENCIAS).sort()).toEqual(Object.keys(PREFERENCIAS_PADRAO).sort())
})

it.each([
  ...Object.entries(AMOSTRAS).flatMap(([tabela, colunas]) =>
    Object.entries(colunas).map(([coluna, [, trecho]]) => [`${tabela}.${coluna}`, trecho]),
  ),
  ...Object.entries(PREFERENCIAS).map(([campo, [, trecho]]) => [`preferências.${campo}`, trecho]),
])('%s está no arquivo', async (_coluna, trecho) => {
  const arquivo = await exportar(await familia())
  // Cada amostra só aparece uma vez, ou o teste não saberia de qual coluna ela veio.
  expect(arquivo.split(trecho!)).toHaveLength(2)
})
