// O app inteiro, sem simulador: as rotas de app/, o Expo Router, as telas e um SQLite em um arquivo.
// São de mentira as peças nativas, a cifra do banco e o arquivo das preferências. Não mede nem desenha nada.
// Antes de tudo o que usa o expo-router.
import { comecarPeloLink, receberLink } from './expo-router-de-verdade'

import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act, type ComponentType } from 'react'
import type { TestInstance } from 'test-renderer'
import { vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { MIGRACOES } from '@/data/banco/migracoes'
import { escolher } from './preferencias'
import { apertarVoltar } from './react-native'
import { desmontarTudo, esperarOBanco, nomeDe, renderizar, textoDe } from './renderizar'

vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('@/data/preferencias/arquivo', () => import('./preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: await abrirArquivo() }),
}))

type Conexao = ReturnType<typeof conexaoDeTeste>

let pasta: string | undefined
let conexao: Conexao | undefined
let migracoes = MIGRACOES
let raiz: TestInstance | undefined

/** O arquivo do diário fica quando o app fecha, e só `reinstalar()` o apaga. */
const arquivo = () =>
  join((pasta ??= mkdtempSync(join(tmpdir(), 'focusfoxfun-'))), 'focusfoxfun.db')

async function abrirArquivo() {
  conexao = conexaoDeTeste(arquivo())
  if ((await migrar(conexao, migracoes)) !== 'pronto')
    throw new Error('O banco é mais novo que o app')
  return conexao
}

/** O banco aberto, para o teste conferir o que ficou guardado. */
export const consultar = <Linha,>(sql: string) => conexao!.getAllAsync<Linha>(sql, [])

/** Um ou mais comandos direto no banco, para montar o que a família já tinha. */
export const executar = (sql: string) => conexao!.execAsync(sql)

const PASTA_DAS_ROTAS = fileURLToPath(new URL('../../app/', import.meta.url))

// O mesmo que o require.context do Metro entrega ao Expo Router.
async function lerRotas() {
  const rotas = new Map<string, object>()
  for (const nome of readdirSync(PASTA_DAS_ROTAS, { recursive: true, encoding: 'utf8' })) {
    if (!nome.endsWith('.tsx')) continue
    const rota = (await import(/* @vite-ignore */ PASTA_DAS_ROTAS + nome)) as object
    rotas.set(`./${nome.replaceAll('\\', '/')}`, rota)
  }
  const contexto = (nome: string) => rotas.get(nome)
  return Object.assign(contexto, {
    keys: () => [...rotas.keys()],
    resolve: (nome: string) => nome,
    id: 'app',
  })
}

type Abertura = {
  /** Abre o app por este link, como em `focusfoxfun:///diario`. */
  link?: string
  /** As migrações da versão instalada. Sem isto, são as desta versão. */
  versao?: readonly string[]
}

/** Abre o app, com o que já houver no arquivo. */
export async function abrirApp({ link, versao = MIGRACOES }: Abertura = {}) {
  migracoes = versao
  comecarPeloLink(link ?? null)
  const { ExpoRoot } = (await import('expo-router/build/ExpoRoot')) as unknown as {
    ExpoRoot: ComponentType<{ context: Awaited<ReturnType<typeof lerRotas>> }>
  }
  raiz = await renderizar(<ExpoRoot context={await lerRotas()} />)
  await esperarATela()
}

/** Como tirar o app da memória. O que foi guardado continua no arquivo. */
export async function fecharApp() {
  await desmontarTudo()
  await conexao?.closeAsync()
  raiz = conexao = undefined
}

/** Apaga o diário e as preferências. Na próxima vez, o app abre como novo. */
export async function reinstalar() {
  await fecharApp()
  if (pasta) rmSync(pasta, { recursive: true })
  pasta = undefined
  escolher({ idioma: null })
}

const estaEscondido = ({ type, props }: TestInstance) =>
  (type === 'ScreenStackItem' && props['aria-hidden'] === true) ||
  (type === 'Screen' && props.activityState === 0)

const semEscondidos = (no: TestInstance): TestInstance[] =>
  estaEscondido(no)
    ? []
    : [no, ...no.children.flatMap((f) => (typeof f === 'string' ? [] : semEscondidos(f)))]

/** Tudo o que está na tela da frente, na ordem: o diálogo aberto ou a rota, sem as que ficaram por baixo. */
export function naTela(): TestInstance[] {
  if (!raiz) throw new Error('O app está fechado')
  const nos = semEscondidos(raiz)
  const dialogo = nos.findLast(({ type }) => type === 'Modal')
  return dialogo ? semEscondidos(dialogo) : nos
}

/** Os textos à vista, um por linha. */
export const textoNaTela = () =>
  naTela()
    .filter(({ type }) => type === 'Text')
    .map(textoDe)
    .join('\n')

/** Uma leitura do banco pode mudar a tela e pedir outra. Espera até a tela parar de mudar. */
async function esperarATela() {
  for (let antes = '', vez = 0; vez < 20; vez++) {
    await esperarOBanco()
    const agora = textoNaTela()
    if (agora !== '' && agora === antes) return
    antes = agora
  }
}

export async function tocarEm(no: TestInstance) {
  if (no.props.disabled) throw new Error(`“${nomeDe(no)}” não responde ao toque agora`)
  await act(async () => (no.props.onPress as () => void)())
  await esperarATela()
}

/** Toca no que tem este nome para o leitor de tela ou este texto. Falha se não houver exatamente um. */
export async function tocar(nome: string) {
  const alvos = naTela().filter(
    (no) => no.type === 'Pressable' && (nomeDe(no) === nome || textoDe(no) === nome),
  )
  if (alvos.length !== 1) throw new Error(`${alvos.length} de “${nome}” em:\n${textoNaTela()}`)
  await tocarEm(alvos[0]!)
}

export async function escreverEm(no: TestInstance, texto: string) {
  await act(async () => (no.props.onChangeText as (texto: string) => void)(texto))
}

export async function escrever(campo: string, texto: string) {
  const alvo = naTela().find((no) => no.type === 'TextInput' && nomeDe(no) === campo)
  if (!alvo) throw new Error(`Não achei o campo “${campo}” em:\n${textoNaTela()}`)
  await escreverEm(alvo, texto)
}

/** Um link tocado em outro app, com este já aberto. */
export async function abrirLink(url: string) {
  await act(async () => receberLink(url))
  await esperarATela()
}

/** O botão Voltar do Android. Devolve `false` quando ele sairia do app. */
export async function voltarNoAndroid() {
  let tratou = false
  await act(async () => {
    tratou = apertarVoltar()
  })
  await esperarATela()
  return tratou
}
