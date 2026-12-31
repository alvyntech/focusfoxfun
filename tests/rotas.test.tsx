import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getNavigationConfig } from 'expo-router/build/getLinkingConfig'
import { getRoutes } from 'expo-router/build/getRoutes'
import { getStateFromPath } from 'expo-router/build/fork/getStateFromPath'
import { getLayoutAnchor } from 'expo-router/build/layoutAnchor'
import {
  CommonActions,
  RouterActionHandling,
  TabRouter,
} from 'expo-router/build/react-navigation/routers/index'
import { inMemoryContext } from 'expo-router/build/testing-library/context-stubs'
import { createElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios } from '@/data/repositorios'
import { TelaAjustes } from '@/features/ajustes/TelaAjustes'
import { TelaDiario } from '@/features/diario/TelaDiario'
import { TelaExportar } from '@/features/exportar/TelaExportar'
import { TelaInicial } from '@/features/inicio/TelaInicial'
import { TelaJuntos } from '@/features/juntos/TelaJuntos'
import { TelaSessao } from '@/features/juntos/TelaSessao'
import { TelaMicroaulas } from '@/features/microaulas/TelaMicroaulas'
import { ABAS } from '@/features/navegacao/abas'
import { LayoutDasAbas } from '@/features/navegacao/LayoutDasAbas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { TelaResumo } from '@/features/resumo/TelaResumo'
import { TelaSeguranca } from '@/features/seguranca/TelaSeguranca'
import NaoEncontrada from '../app/+not-found'
import { unstable_settings } from '../app/_layout'
import { ComPerfil } from './apoio/perfil'
import { Platform } from './apoio/react-native'
import { esperarOBanco, renderizar, textoDe, tocar, todos } from './apoio/renderizar'

const router = vi.hoisted(() => ({
  canGoBack: vi.fn(),
  back: vi.fn(),
  replace: vi.fn(),
  navigate: vi.fn(),
  dismissTo: vi.fn(),
}))
const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({ abrirBanco: vi.fn() }))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  Stack: { Screen: () => null },
  DefaultTheme: { colors: {} },
  Redirect: ({ href }: { href: string }) => createElement('Redirect', { href }),
  useRouter: () => router,
}))
vi.mock('expo-router/js-tabs', () => ({
  Tabs: Object.assign((props: object) => createElement('Tabs', props), {
    Screen: (props: object) => createElement('Tela', props),
  }),
}))

// Vazio, como logo depois das boas-vindas.
beforeEach(async () => {
  vi.clearAllMocks()
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  aparelho.repositorios = criarRepositorios(conexao, {
    novoId: () => 'id',
    agora: () => new Date(2026, 2, 10, 12),
  })
})

const raiz = fileURLToPath(new URL('..', import.meta.url))
async function abrir(Tela: () => React.ReactNode) {
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil>
        <Tela />
      </ComPerfil>
    </PreferenciasProvider>,
  )
  await esperarOBanco()
  return tela
}

const arquivos = readdirSync(`${raiz}app`, { recursive: true, encoding: 'utf8' })
  .filter((arquivo) => arquivo.endsWith('.tsx'))
  .map((arquivo) => arquivo.replaceAll('\\', '/').replace('.tsx', ''))

// Cada arquivo em app/ vira um endereço que um link abre. Uma tela nova entra nesta lista.
it('o app só tem as rotas previstas', () => {
  expect([...arquivos].sort()).toEqual(
    [
      ...['_layout', '+not-found', '(abas)/_layout'],
      ...ABAS.map(({ rota }) => `(abas)/${rota}`),
      ...['ajustes', 'apagar-tudo', 'exportar', 'guardar-copia', 'microaula/[id]'],
      ...['novo-registro', 'registro/[id]', 'seguranca', 'sessao', 'trazer-copia'],
      'mensagem-da-semana', // Só no pacote do piloto.
      'componentes', // Só em desenvolvimento.
    ].sort(),
  )
})

it('o Expo Router não cria a lista de telas em inglês', () => {
  const { expo } = JSON.parse(readFileSync(`${raiz}app.json`, 'utf8')) as {
    expo: { scheme: string; plugins: unknown[] }
  }
  expect(expo.plugins).toContainEqual(['expo-router', { sitemap: false }])
  expect(expo.scheme).toBe('pipali')
})

// Usa a leitura de rotas e de endereços do próprio Expo Router sobre os arquivos de app/.
describe('por link', () => {
  const Nada = () => null
  const rotas = getRoutes(
    inMemoryContext({
      ...Object.fromEntries(arquivos.map((arquivo) => [arquivo, Nada])),
      _layout: { default: Nada, unstable_settings },
    }),
    { skipGenerated: true },
  )!
  const config = getNavigationConfig(rotas, true, { sitemap: false, notFound: true })

  function telaDe(endereco: string) {
    const nomes: string[] = []
    let estado = getStateFromPath(endereco, config as never)
    while (estado) {
      const rota = estado.routes[estado.routes.length - 1]!
      nomes.push(rota.name)
      estado = rota.state as typeof estado
    }
    return nomes.slice(1).join('/')
  }

  it.each([
    ['/', '(abas)/index'],
    ['/juntos', '(abas)/juntos'],
    ['/microaulas', '(abas)/microaulas'],
    ['/diario', '(abas)/diario'],
    ['/resumo', '(abas)/resumo'],
    ['/ajustes', 'ajustes'],
    ['/seguranca', 'seguranca'],
    ['/novo-registro?tema=sono', 'novo-registro'],
    ['/registro/abc', 'registro/[id]'],
    ['/apagar-tudo', 'apagar-tudo'],
    ['/exportar', 'exportar'],
    ['/microaula/um-livro-do-jeito-de-voces', 'microaula/[id]'],
    ['/guardar-copia', 'guardar-copia'],
    ['/trazer-copia', 'trazer-copia'],
    ['/mensagem-da-semana?ate=2027-01-16', 'mensagem-da-semana'],
    ['/nao-existe', '+not-found'],
  ])('pipali:/%s abre %s', (endereco, tela) => expect(telaDe(endereco)).toBe(tela))

  it('a sessão fica fora das abas, que somem enquanto ela dura', () => {
    expect(telaDe('/sessao')).toBe('sessao')
  })

  it('quem entra direto em uma tela de apoio encontra as abas ao voltar', () => {
    expect(getLayoutAnchor(rotas)).toBe('(abas)')
  })
})

it('um endereço que não existe volta ao início', async () => {
  const tela = await renderizar(<NaoEncontrada />)
  expect(todos(tela, 'Redirect')[0]?.props.href).toBe('/')
})

describe('o Voltar do Android nas abas', () => {
  it.each(ABAS.map(({ rota }, index) => [rota, index] as const))('em %s', async (_rota, index) => {
    const [abas] = todos(await renderizar(<LayoutDasAbas />), 'Tabs')
    const nomes = todos(abas!, 'Tela').map(({ props }) => props.name as string)
    expect(nomes).toEqual(ABAS.map(({ rota }) => rota))

    const roteador = TabRouter({ backBehavior: abas!.props.backBehavior as 'firstRoute' })
    const depois = roteador.getStateForAction(
      {
        ...{ key: 'abas', type: 'tab', stale: false, routeKeySeq: 0, index, routeNames: nomes },
        routes: nomes.map((name) => ({ key: name, name })),
      },
      CommonActions.goBack(),
      { routeNames: nomes, routeGetIdList: {} },
    )
    // Do Início, ninguém trata o Voltar, e o Android sai do app.
    if (index === 0) expect(depois).toBe(RouterActionHandling.Unhandled)
    else expect(depois).toMatchObject({ state: { index: 0 } })
  })
})

const titulosDe = (tela: Parameters<typeof todos>[0]) =>
  todos(tela, 'Text')
    .filter((no) => no.props.accessibilityRole === 'header')
    .map(textoDe)

it.each([
  ['Olá, família!', TelaInicial],
  ['Juntos', TelaJuntos],
  ['Microaulas', TelaMicroaulas],
  ['Diário', TelaDiario],
  ['Resumo', TelaResumo],
])('%s tem título e abre Segurança e Ajustes pelo menu', async (titulo, Tela) => {
  const tela = await abrir(Tela)
  expect(titulosDe(tela)[0]).toBe(titulo)

  for (const [nome, rota] of [
    ['Segurança', '/seguranca'],
    ['Ajustes', '/ajustes'],
  ] as const) {
    await tocar(tela, 'Pressable', 'Abrir menu')
    const [menu] = todos(tela, 'Modal')
    await tocar(menu!, 'Pressable', nome)
    expect(router.navigate).toHaveBeenLastCalledWith(rota)
    expect(todos(tela, 'Modal')).toEqual([])
  }
})

// Só mostra que as molduras pedem o espaço. Se o campo fica à vista, quem diz é o aparelho.
it.each([
  ['aba', TelaResumo],
  ['aba com uma lista longa', TelaDiario],
  ['empilhada', TelaAjustes],
])('a moldura %s abre espaço para o teclado nos dois sistemas', async (_moldura, Tela) => {
  try {
    for (const sistemaAtual of ['ios', 'android'] as const) {
      Platform.OS = sistemaAtual
      const tela = await abrir(Tela)
      const [espaco] = todos(tela, 'KeyboardAvoidingView')
      expect(espaco!.props).toMatchObject({
        behavior: 'padding',
        enabled: sistemaAtual === 'android',
      })
      const [rolagem] = todos(espaco!, 'ScrollView', 'FlatList')
      expect(rolagem!.props.automaticallyAdjustKeyboardInsets).toBe(true)
    }
  } finally {
    Platform.OS = 'ios'
  }
})

it('o início abre com a microaula, a tela B', async () => {
  expect(titulosDe(await abrir(TelaInicial))).toEqual([
    ...['Olá, família!', 'Siga a curiosidade', 'Diário rápido', 'Juntos'],
    'Para a próxima consulta',
  ])
})

describe.each([
  ['Ajustes', TelaAjustes],
  ['Segurança', TelaSeguranca],
  ['Exportar tudo', TelaExportar],
])('%s', (titulo, Tela) => {
  it.each([
    [true, 'back'],
    [false, 'replace'],
  ] as const)('sempre tem para onde voltar (há histórico: %s)', async (ha, acao) => {
    router.canGoBack.mockReturnValue(ha)
    const tela = await abrir(Tela)
    expect(titulosDe(tela)[0]).toBe(titulo)
    await tocar(tela, 'Pressable', 'Voltar')
    expect(router[acao]).toHaveBeenCalledOnce()
  })
})

it('um link para a sessão, sem nenhuma aberta, leva à preparação, sem empilhar outras abas', async () => {
  const tela = await abrir(TelaSessao)
  expect(textoDe(tela)).toBe('')
  expect(router.dismissTo).toHaveBeenCalledExactlyOnceWith('/juntos')
})
