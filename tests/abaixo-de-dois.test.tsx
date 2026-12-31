import { act, createElement, useReducer, type ReactNode } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { mudarFoco } from './apoio/foco'
import { escolher } from './apoio/preferencias'
import { desmontarTudo, esperarOBanco, renderizar, textoDe, tocar, todos } from './apoio/renderizar'

// Um teste para cada caminho até Juntos (RF01). O app roda sobre um SQLite de verdade, e a navegação é só a
// troca de tela. A barra de abas tem o próprio teste, em BarraDeAbas.test.tsx.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  Telas: (): ReactNode => null,
  ir: vi.fn(),
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: aparelho.banco }),
}))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => {
  const router = { navigate: aparelho.ir, dismissTo: aparelho.ir, canGoBack: () => true }
  return {
    ...(await import('./apoio/foco')),
    DefaultTheme: { colors: {} },
    Stack: Object.assign(() => createElement(aparelho.Telas), { Screen: () => null }),
    ThemeProvider: ({ children }: { children: ReactNode }) => children,
    useRouter: () => router,
  }
})

const { TelaAjustes } = await import('@/features/ajustes/TelaAjustes')
const { TelaInicial } = await import('@/features/inicio/TelaInicial')
const { TelaJuntos } = await import('@/features/juntos/TelaJuntos')
const { TelaSessao } = await import('@/features/juntos/TelaSessao')

const { juntos, inicio, sessao, perfil: textos, comum } = IDIOMAS['pt-BR']
const TRES = ['bolhas', 'uma-torre-a-dois', 'flor-que-se-abre']
const CAMINHOS = [
  ['/juntos', TelaJuntos],
  ['/sessao', TelaSessao],
] as const

let conexao: Conexao
let repositorios: Repositorios

beforeEach(async () => {
  escolher()
  mudarFoco(true)
  aparelho.ir.mockClear()
  conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, {
    novoId: () => crypto.randomUUID(),
    agora: () => new Date(),
  })
  aparelho.banco = conexao
})
afterEach(desmontarTudo)

async function abrir(Telas: () => ReactNode) {
  aparelho.Telas = Telas
  const app = await renderizar(<Layout />)
  await esperarOBanco()
  return app
}
const comecarUmaSessao = async () => {
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  await repositorios.sessoes.comecar(TRES)
  await repositorios.sessoes.marcar(0, 'feita')
}
const mudarParaAbaixoDe2 = async (app: TestInstance) => {
  for (const nome of [textos.mudar, textos.faixas.abaixo_de_2, comum.guardar]) {
    await tocar(app, 'Pressable', nome)
    await esperarOBanco()
  }
}

/** Nada de Juntos na tela, e o app foi para o início. */
function esperarOInicio(app: TestInstance) {
  expect(textoDe(app)).toBe('')
  expect(todos(app, 'Pressable')).toEqual([])
  expect(aparelho.ir).toHaveBeenCalledExactlyOnceWith('/')
}

describe('abaixo de 2 anos', () => {
  it('o início não convida para Juntos e mantém a microaula e o diário', async () => {
    await repositorios.perfil.guardar({ apelido: null, faixa: 'abaixo_de_2' })
    const texto = textoDe(await abrir(TelaInicial))
    expect(texto).not.toContain(inicio.juntos.titulo)
    expect(texto).not.toContain(inicio.juntos.abrir)
    expect(texto).toContain(inicio.microaula.titulo)
    expect(texto).toContain(inicio.diario.titulo)
  })

  it.each(CAMINHOS)('o link focusfoxfun:/%s leva ao início', async (_rota, Tela) => {
    await repositorios.perfil.guardar({ apelido: null, faixa: 'abaixo_de_2' })
    esperarOInicio(await abrir(Tela))
  })

  it.each(CAMINHOS)('voltar pelo histórico a %s leva ao início', async (_rota, Tela) => {
    await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
    await repositorios.sessoes.comecar(TRES)
    let abrirAjustes = (_abertos: boolean) => {}
    // A tela de Juntos fica montada por baixo de Ajustes, como na pilha.
    const Pilha = () => {
      const [ajustes, mudar] = useReducer((_: boolean, novo: boolean) => novo, false)
      abrirAjustes = mudar
      return ajustes ? [<Tela key="tela" />, <TelaAjustes key="ajustes" />] : [<Tela key="tela" />]
    }
    const app = await abrir(Pilha)
    expect(textoDe(app)).not.toBe('')

    await act(async () => {
      mudarFoco(false)
      abrirAjustes(true)
    })
    await mudarParaAbaixoDe2(app)
    expect(aparelho.ir).not.toHaveBeenCalled()

    await act(async () => {
      abrirAjustes(false)
      mudarFoco(true)
    })
    await esperarOBanco()
    esperarOInicio(app)
  })

  it.each(CAMINHOS)('uma sessão aberta não é retomada em %s', async (_rota, Tela) => {
    await comecarUmaSessao()
    // Pelo app isto não acontece: trocar a faixa encerra a sessão. É a última barreira.
    await conexao.runAsync("UPDATE perfil SET faixa = 'abaixo_de_2'", [])
    expect(await repositorios.sessoes.emAndamento()).not.toBeNull()
    esperarOInicio(await abrir(Tela))
  })

  it('o início não oferece continuar uma sessão aberta', async () => {
    await comecarUmaSessao()
    await conexao.runAsync("UPDATE perfil SET faixa = 'abaixo_de_2'", [])
    const texto = textoDe(await abrir(TelaInicial))
    expect(texto).toContain(inicio.microaula.titulo)
    expect(texto).not.toContain(inicio.sessaoAberta.titulo)
    expect(texto).not.toContain(inicio.sessaoAberta.continuar)
  })

  it('trocar a faixa encerra a sessão aberta, que não volta ao desfazer a troca', async () => {
    await comecarUmaSessao()
    await mudarParaAbaixoDe2(await abrir(TelaAjustes))
    expect(await repositorios.sessoes.emAndamento()).toBeNull()

    await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
    await desmontarTudo()
    const app = await abrir(TelaJuntos)
    expect(textoDe(app)).not.toContain(juntos.aberta.titulo)
    expect(textoDe(app)).toContain(juntos.comecar)
  })

  it('as sessões antigas continuam guardadas', async () => {
    await comecarUmaSessao()
    await mudarParaAbaixoDe2(await abrir(TelaAjustes))
    const [guardada] = await repositorios.sessoes.listar()
    expect(guardada?.brincadeiras).toEqual(['bolhas'])
  })
})

it('a partir de 2 anos, os mesmos caminhos abrem', async () => {
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  expect(textoDe(await abrir(TelaInicial))).toContain(inicio.juntos.abrir)
  await desmontarTudo()

  await comecarUmaSessao()
  expect(textoDe(await abrir(TelaInicial))).toContain(inicio.sessaoAberta.continuar)
  expect(textoDe(await abrir(TelaJuntos))).toContain(juntos.aberta.titulo)
  expect(textoDe(await abrir(TelaSessao))).toContain(sessao.etapa(2, 3))
  expect(aparelho.ir).not.toHaveBeenCalled()
})
