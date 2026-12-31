import { act, createElement, type ReactNode } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { CORES } from '@/design-system/tokens'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { contraste } from './apoio/contraste'
import { fundoDe } from './apoio/fundo'
import { disco, escolher } from './apoio/preferencias'
import { Appearance, mudarMovimentoDoAparelho, sistema } from './apoio/react-native'
import {
  achar,
  desmontarTudo,
  estaMarcada,
  estiloDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from './apoio/renderizar'

// O app sobre um SQLite de verdade. A abertura cifrada e a navegação são de mentira.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  Telas: (): ReactNode => null,
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: aparelho.banco }),
}))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  DefaultTheme: { colors: {} },
  Stack: () => createElement(aparelho.Telas),
  ThemeProvider: ({ children }: { children: ReactNode }) => children,
  useRouter: () => ({ canGoBack: () => false, replace: () => {} }),
}))

const { TelaAjustes } = await import('@/features/ajustes/TelaAjustes')
const { ajustes: textos, privacidade } = IDIOMAS['pt-BR']

let conexao: Conexao
let repositorios: Repositorios

beforeEach(async () => {
  escolher()
  Object.assign(sistema, { modo: 'light', fontScale: 1, reduzirMovimento: false })
  conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, {
    novoId: () => 'id',
    agora: () => new Date(2026, 2, 10, 12),
  })
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  Object.assign(aparelho, { banco: conexao, Telas: TelaAjustes })
})
afterEach(async () => {
  await desmontarTudo()
  Appearance.setColorScheme('auto')
})

const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
async function abrir() {
  const app = await renderizar(<Layout />)
  await vi.waitFor(async () => {
    await esperar()
    expect(textoDe(app)).toContain(textos.titulo)
  })
  return app
}
/** Fecha tudo e abre o app outra vez, sobre os mesmos arquivos. */
async function reabrir() {
  await desmontarTudo()
  return abrir()
}
async function tocarE(app: TestInstance, nome: string) {
  await tocar(app, 'Pressable', nome)
  await esperar()
}
const marcada = (app: TestInstance, nome: string) => estaMarcada(achar(app, 'Pressable', nome))
const titulo = (app: TestInstance) => estiloDe(achar(app, 'Text', textos.titulo))

it('o som começa desligado, o resto segue o aparelho, e tudo está em um lugar só', async () => {
  const app = await abrir()
  expect(marcada(app, 'Som')).toBe(false)
  expect(marcada(app, 'Animações')).toBe(true)
  expect(marcada(app, 'Texto maior')).toBe(false)
  expect(marcada(app, 'Do aparelho')).toBe(true)
  for (const paragrafo of privacidade.paragrafos) expect(textoDe(app)).toContain(paragrafo)
})

it('cada ajuste vale na hora e continua ao reabrir', async () => {
  const app = await abrir()
  const antes = titulo(app).fontSize as number
  for (const nome of ['Som', 'Animações', 'Texto maior', 'Escuro']) await tocarE(app, nome)

  const conferir = async (tela: TestInstance) => {
    expect(marcada(tela, 'Som')).toBe(true)
    expect(marcada(tela, 'Animações')).toBe(false)
    expect(marcada(tela, 'Texto maior')).toBe(true)
    expect(marcada(tela, 'Escuro')).toBe(true)
    expect(titulo(tela).fontSize).toBeGreaterThan(antes)
    expect(titulo(tela).color).toBe(CORES.escuro.texto)
  }
  await conferir(app)
  expect((await repositorios.ajustes.ler()).som).toBe(true)
  await conferir(await reabrir())
})

it('desligar também vale na hora e ao reabrir', async () => {
  await repositorios.ajustes.mudar({ som: true })
  escolher({ textoMaior: true, tema: 'escuro', movimento: 'reduzido' })
  const app = await abrir()
  for (const nome of ['Som', 'Animações', 'Texto maior', 'Claro']) await tocarE(app, nome)
  const depois = await reabrir()
  expect(['Som', 'Animações', 'Texto maior'].map((nome) => marcada(depois, nome))).toEqual([
    ...[false, true, false],
  ])
  expect(titulo(depois).color).toBe(CORES.claro.texto)
})

it('abaixo de 2 anos, sem Juntos, não há som para ligar', async () => {
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: 'abaixo_de_2' })
  const app = await abrir()
  expect(textoDe(app)).toContain('Animações')
  expect(textoDe(app)).not.toContain(textos.conforto.ajudaDoSom)
})

it('o app não liga animações quando o aparelho pede menos movimento', async () => {
  const app = await abrir()
  await act(async () => mudarMovimentoDoAparelho(true))
  expect(achar(app, 'Pressable', 'Animações').props.disabled).toBe(true)
  expect(textoDe(app)).toContain(textos.conforto.reduzidoNoAparelho)
})

it('mudar o som não mexe na região nem no idioma do documento', async () => {
  await repositorios.ajustes.mudar({ regiao: 'outro_lugar', idiomaDoDocumento: 'pt-BR' })
  await tocarE(await abrir(), 'Som')
  expect(await repositorios.ajustes.ler()).toEqual({
    ...{ regiao: 'outro_lugar', idiomaDoDocumento: 'pt-BR', som: true },
  })
})

it('se não der para guardar, vale agora e avisa', async () => {
  const app = await abrir()
  vi.spyOn(conexao, 'runAsync').mockRejectedValueOnce(new Error('disco cheio'))
  await tocarE(app, 'Som')
  expect(marcada(app, 'Som')).toBe(true)
  expect(textoDe(app)).toContain(textos.naoGuardou)
  await tocarE(app, 'Som')
  expect(textoDe(app)).not.toContain(textos.naoGuardou)

  disco.cheio = true
  await tocarE(app, 'Texto maior')
  expect(marcada(app, 'Texto maior')).toBe(true)
  expect(textoDe(app)).toContain(textos.naoGuardou)
})

it.each(['light', 'dark'] as const)('tem contraste AA no modo %s', async (modo) => {
  sistema.modo = modo
  for (const texto of todos(await abrir(), 'Text')) {
    const cor = estiloDe(texto).color as string
    expect(contraste(cor, fundoDe(texto, false)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
  }
})
