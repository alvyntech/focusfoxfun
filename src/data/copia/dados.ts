import { prepararAjustes } from '@/domain/ajustes'
import { conferirInstante, CopiaInvalida, type ResumoDosDados } from '@/domain/copia'
import { conferirData, type Data } from '@/domain/data'
import { DadosInvalidos } from '@/domain/dados-invalidos'
import { prepararPerfil } from '@/domain/perfil'
import { prepararPergunta } from '@/domain/pergunta'
import { prepararRegistro } from '@/domain/registro'
import { prepararBrincadeiras } from '@/domain/sessao'
import { emTransacao, type Conexao, type Valor } from '../banco/conexao'
import { migrar } from '../banco/migrar'
import { MIGRACOES } from '../banco/migracoes'
import { criarRepositorios } from '../repositorios'

type Linha = Record<string, Valor>
type Tabelas = Record<string, Linha[]>

/** O que vai cifrado no arquivo, em JSON. */
type Conteudo = {
  /** A versão do banco de onde as tabelas saíram: a posição em MIGRACOES. */
  versao: number
  criadaEm: string
  tabelas: Tabelas
}

/** Um banco vazio que some ao fechar. A cópia é conferida nele, longe do que está guardado. */
export type AbrirMemoria = () => Promise<Conexao & { closeAsync(): Promise<void> }>

/** Uma cópia que já passou por todas as conferências, na versão atual do banco. */
export type DadosConferidos = { criadaEm: string; resumo: ResumoDosDados; tabelas: Tabelas }

// Os nomes vêm sempre do banco, e nunca do arquivo: eles entram direto no SQL.
async function nomesDasTabelas(conexao: Conexao): Promise<string[]> {
  const linhas = await conexao.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite~_%' ESCAPE '~'",
    [],
  )
  return linhas.map(({ name }) => name)
}

async function nomesDasColunas(conexao: Conexao, tabela: string): Promise<string[]> {
  const linhas = await conexao.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabela})`, [])
  return linhas.map(({ name }) => name)
}

/** Todas as tabelas, sem lista à parte: uma tabela nova entra na cópia sozinha. */
async function lerTabelas(conexao: Conexao): Promise<Tabelas> {
  const tabelas: Tabelas = {}
  for (const tabela of await nomesDasTabelas(conexao)) {
    // A ordem de criação desempata a de alguns itens na tela.
    tabelas[tabela] = await conexao.getAllAsync<Linha>(`SELECT * FROM ${tabela} ORDER BY rowid`, [])
  }
  return tabelas
}

const mesmosNomes = (a: string[], b: string[]) =>
  a.length === b.length && a.every((nome) => b.includes(nome))

/** Tira o que está no banco e põe estas tabelas no lugar. Chame dentro de uma transação. */
async function trocarTabelas(conexao: Conexao, tabelas: Tabelas): Promise<void> {
  const nomes = await nomesDasTabelas(conexao)
  if (!mesmosNomes(nomes, Object.keys(tabelas))) throw new Error('As tabelas não são as do banco')

  // As ligações são conferidas no COMMIT, e não a cada linha. Assim a ordem das tabelas não importa.
  await conexao.execAsync('PRAGMA defer_foreign_keys = ON')
  for (const nome of nomes) await conexao.runAsync(`DELETE FROM ${nome}`, [])
  for (const nome of nomes) {
    const colunas = await nomesDasColunas(conexao, nome)
    const inserir = `INSERT INTO ${nome} (${colunas.join(', ')})
      VALUES (${colunas.map(() => '?').join(', ')})`
    for (const linha of tabelas[nome] ?? []) {
      if (!mesmosNomes(colunas, Object.keys(linha)))
        throw new Error('As colunas não são as do banco')
      await conexao.runAsync(
        inserir,
        colunas.map((coluna) => linha[coluna] ?? null),
      )
    }
  }
}

export async function lerDados(conexao: Conexao, agora: Date): Promise<string> {
  // Na fila das escritas, para nenhuma mudar uma tabela enquanto a cópia lê a outra.
  const tabelas = await emTransacao(conexao, () => lerTabelas(conexao))
  const conteudo: Conteudo = {
    versao: MIGRACOES.length,
    criadaEm: agora.toISOString(),
    tabelas,
  }
  return JSON.stringify(conteudo)
}

/** O que está no banco. Nulo se ainda não há perfil. */
export async function resumirDados(conexao: Conexao): Promise<ResumoDosDados | null> {
  return conexao.getFirstAsync<ResumoDosDados>(
    `SELECT apelido, faixa,
       (SELECT count(*) FROM registro) AS registros,
       (SELECT count(*) FROM pergunta) AS perguntas,
       (SELECT count(*) FROM sessao) AS sessoes,
       (SELECT count(DISTINCT microaula) FROM microaula_lida) AS microaulas
     FROM perfil`,
    [],
  )
}

/** O SQLite já conferiu tipos, códigos e ligações. Aqui passam as regras que só o domínio conhece. */
async function conferirRegras(conexao: Conexao): Promise<void> {
  const { perfil, ajustes, registros, perguntas, sessoes } = criarRepositorios(conexao, {
    novoId: () => '',
    agora: () => new Date(0),
  })
  const guardado = await perfil.ler()
  if (!guardado) throw new DadosInvalidos('perfil')
  prepararPerfil(guardado)
  prepararAjustes(await ajustes.ler())
  for (const registro of await registros.listar()) prepararRegistro(registro)
  for (const { texto } of await perguntas.listar()) prepararPergunta(texto)

  const aberta = await sessoes.emAndamento()
  if (aberta) {
    prepararBrincadeiras(aberta.etapas.map(({ brincadeira }) => brincadeira))
    if (aberta.daVez === -1) throw new DadosInvalidos('sessao')
  }

  const dias = await conexao.getAllAsync<{ dia: Data }>(
    `SELECT escrito_no_dia AS dia FROM registro
     UNION SELECT dia FROM sessao
     UNION SELECT dia FROM sessao_em_andamento
     UNION SELECT dia FROM microaula_lida
     UNION SELECT dia FROM ideia_de_hoje`,
    [],
  )
  for (const { dia } of dias) conferirData(dia)
}

function lerConteudo(texto: string, versaoAtual: number): Conteudo {
  const { versao, criadaEm, tabelas } = JSON.parse(texto) as Conteudo
  if (!Number.isInteger(versao) || versao < 1) throw new DadosInvalidos('versao')
  if (versao > versaoAtual) throw new CopiaInvalida('mais-nova')
  return { versao, criadaEm: conferirInstante(criadaEm, 'criadaEm'), tabelas }
}

/**
 * Monta os dados da cópia em um banco à parte, na versão em que eles foram guardados, e aplica nele as
 * migrações que faltam. Uma cópia antiga passa pelo mesmo caminho que o banco de quem atualiza o app.
 */
export async function conferirDados(
  texto: string,
  abrirMemoria: AbrirMemoria,
  migracoes: readonly string[] = MIGRACOES,
): Promise<DadosConferidos> {
  const memoria = await abrirMemoria()
  try {
    const { versao, criadaEm, tabelas } = lerConteudo(texto, migracoes.length)
    await migrar(memoria, migracoes.slice(0, versao))
    await emTransacao(memoria, () => trocarTabelas(memoria, tabelas))
    await migrar(memoria, migracoes)
    await conferirRegras(memoria)
    const resumo = await resumirDados(memoria)
    if (!resumo) throw new DadosInvalidos('perfil')
    return { criadaEm, resumo, tabelas: await lerTabelas(memoria) }
  } catch (erro) {
    // O erro original não segue adiante: ele pode trazer um trecho do diário.
    throw erro instanceof CopiaInvalida ? erro : new CopiaInvalida('danificada')
  } finally {
    await memoria.closeAsync().catch(() => undefined)
  }
}

/** Troca tudo em uma transação. Se algo falhar, o que estava guardado continua igual. */
export function trocarDados(conexao: Conexao, { tabelas }: DadosConferidos): Promise<void> {
  return emTransacao(conexao, () => trocarTabelas(conexao, tabelas))
}
