import { act, createElement, type ReactNode } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { listarBrincadeiras } from '@/conteudo'
import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { audio, silenciar } from './apoio/expo-audio'
import { mudarFoco } from './apoio/foco'
import { escolher } from './apoio/preferencias'
import { apertarVoltar, Platform, sistema } from './apoio/react-native'
import {
  desmontarTudo,
  esperarOBanco,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from './apoio/renderizar'

// O app sobre um SQLite de verdade. A abertura cifrada é de mentira, e a navegação é só a troca de tela.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  rota: '/juntos',
  mudou: () => {},
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: aparelho.banco }),
}))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => {
  const { useReducer } = await import('react')
  const ir = (rota: string) => {
    aparelho.rota = rota
    aparelho.mudou()
  }
  const router = { navigate: ir, dismissTo: ir, replace: ir, canGoBack: () => false }
  const Pilha = () => {
    const [, redesenhar] = useReducer((vez: number) => vez + 1, 0)
    aparelho.mudou = redesenhar
    const Tela = telas[aparelho.rota]
    return Tela ? createElement(Tela) : createElement('Rota', null, aparelho.rota)
  }
  return {
    ...(await import('./apoio/foco')),
    DefaultTheme: { colors: {} },
    Stack: Object.assign(Pilha, { Screen: (props: object) => createElement('Opcoes', props) }),
    ThemeProvider: ({ children }: { children: ReactNode }) => children,
    useRouter: () => router,
  }
})

const { TelaJuntos } = await import('@/features/juntos/TelaJuntos')
const { TelaSessao } = await import('@/features/juntos/TelaSessao')
const telas: Record<string, () => ReactNode> = { '/juntos': TelaJuntos, '/sessao': TelaSessao }

const { juntos, sessao, comum } = IDIOMAS['pt-BR']
const catalogo = listarBrincadeiras('2_a_3', 'pt-BR')

let conexao: Conexao
let repositorios: Repositorios

beforeEach(async () => {
  Platform.OS = 'ios'
  Object.assign(sistema, { fontScale: 1, anuncios: [] })
  mudarFoco(true)
  silenciar()
  escolher()
  conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, {
    novoId: () => crypto.randomUUID(),
    agora: () => new Date(),
  })
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  Object.assign(aparelho, { banco: conexao, rota: '/juntos' })
})
afterEach(async () => {
  await desmontarTudo()
  vi.useRealTimers()
})

async function abrir(rota = aparelho.rota) {
  aparelho.rota = rota
  const app = await renderizar(<Layout />)
  await esperarOBanco()
  return app
}
async function tocarE(app: TestInstance, ...nomes: string[]) {
  for (const nome of nomes) {
    await tocar(app, 'Pressable', nome)
    await esperarOBanco()
  }
}
const botoes = (app: TestInstance) =>
  todos(app, 'Pressable')
    .filter(({ props }) => props.accessible !== false)
    .map(nomeDe)
const emAndamento = async () =>
  (await repositorios.sessoes.emAndamento())?.etapas.map(({ brincadeira }) => brincadeira)
const historico = async () =>
  (await repositorios.sessoes.listar()).map(({ brincadeiras }) => brincadeiras)
const ids = (...posicoes: number[]) => posicoes.map((i) => catalogo[i]!.id)

describe('a preparação', () => {
  it('já traz três, e o adulto troca na ordem que quiser', async () => {
    const app = await abrir()
    expect(textoDe(app)).toContain(juntos.selecionadas(3))
    const naOrdem = (i: number, posicao: number) => juntos.naOrdem(catalogo[i]!.titulo, posicao)

    await tocarE(app, naOrdem(0, 1))
    expect(textoDe(app)).toContain(juntos.selecionadas(2))
    // Com duas, não começa.
    await tocarE(app, juntos.comecar)
    expect(aparelho.rota).toBe('/juntos')

    await tocarE(app, catalogo[7]!.titulo)
    expect(botoes(app)).toContain(naOrdem(7, 3))
    await tocarE(app, juntos.comecar)
    expect(aparelho.rota).toBe('/sessao')
    expect(await emAndamento()).toEqual(ids(1, 2, 7))
  })

  it('a quarta não entra, e a tela diz como abrir uma vaga', async () => {
    const app = await abrir()
    await tocarE(app, catalogo[5]!.titulo)
    expect(textoDe(app)).toContain(juntos.jaSaoTres)
    await tocarE(app, juntos.comecar)
    expect(await emAndamento()).toEqual(ids(0, 1, 2))
  })

  it('oferece outra combinação', async () => {
    const app = await abrir()
    await tocarE(app, juntos.outraCombinacao, juntos.comecar)
    expect(await emAndamento()).toEqual(ids(3, 4, 5))
  })

  it('se não der para guardar, avisa e continua na preparação', async () => {
    const app = await abrir()
    vi.spyOn(conexao, 'runAsync').mockRejectedValueOnce(new Error('disco cheio'))
    await tocarE(app, juntos.comecar)
    expect(textoDe(app)).toContain(juntos.naoComecou)
    expect(aparelho.rota).toBe('/juntos')
    await tocarE(app, juntos.comecar)
    expect(aparelho.rota).toBe('/sessao')
  })
})

describe('a sessão', () => {
  const comecar = async () => {
    const app = await abrir()
    await tocarE(app, juntos.comecar)
    return app
  }

  it('mostra a etapa, o convite e o roteiro, e termina sozinha depois da terceira', async () => {
    const app = await comecar()
    for (const posicao of [1, 2, 3]) {
      const { convite, titulo, paraOAdulto } = catalogo[posicao - 1]!
      const texto = textoDe(app)
      for (const parte of [sessao.etapa(posicao, 3), convite, titulo, paraOAdulto]) {
        expect(texto).toContain(parte)
      }
      expect(sistema.anuncios.at(-1)).toBe(`${sessao.etapa(posicao, 3)}. ${convite}`)
      await tocarE(app, posicao === 3 ? sessao.terminamos : sessao.proxima)
    }
    expect(textoDe(app)).toContain(sessao.fim.titulo)
    expect(textoDe(app)).toContain(catalogo[2]!.ideiaParaDepois)
    expect(await historico()).toEqual([ids(0, 1, 2)])
  })

  it.each([1, 1.5, 3])(
    'com a letra em %s, pausar, encerrar e pular ficam fora do que rola, em toda etapa',
    async (fontScale) => {
      sistema.fontScale = fontScale
      const app = await comecar()
      for (const seguir of [sessao.proxima, sessao.proxima, sessao.terminamos]) {
        const queRolam = todos(app, 'ScrollView').flatMap(botoes)
        const presos = botoes(app).filter((nome) => !queRolam.includes(nome))
        expect(presos).toEqual(
          expect.arrayContaining([sessao.pausar, sessao.encerrar, sessao.pular]),
        )
        expect(botoes(app)).toContain(seguir)
        await tocarE(app, seguir)
      }
    },
  )

  it('não mostra abas, menu, diário nem um jeito de começar outra sessão, nem no fim', async () => {
    const app = await comecar()
    const daCrianca = [1, 2, 3].map(sessao.brincar.bolha.nome)
    expect(botoes(app)).toEqual([
      ...[sessao.pausar, sessao.encerrar, ...daCrianca],
      ...[sessao.pular, sessao.proxima],
    ])
    await tocarE(app, sessao.pausar)
    const pausa = todos(app, 'Modal')[0]!
    expect(botoes(pausa)).toEqual([comum.fechar, sessao.retomar, sessao.encerrar])
    await tocarE(pausa, sessao.encerrar)
    expect(botoes(app)).toEqual([sessao.fim.voltar])
    await tocarE(app, sessao.fim.voltar)
    expect(aparelho.rota).toBe('/')
  })

  it('pular as três também encerra, e nada fica guardado', async () => {
    const app = await comecar()
    await tocarE(app, sessao.pular, sessao.pular, sessao.pular)
    expect(textoDe(app)).toContain(sessao.fim.titulo)
    expect(await emAndamento()).toBeUndefined()
    expect(await historico()).toEqual([])
  })

  it('encerrar no meio guarda só o que foi feito', async () => {
    const app = await comecar()
    await tocarE(app, sessao.proxima, sessao.pular, sessao.encerrar)
    expect(textoDe(app)).toContain(catalogo[0]!.ideiaParaDepois)
    expect(await historico()).toEqual([ids(0)])
  })

  it('encerrar sem nenhuma feita não guarda uma sessão', async () => {
    const app = await comecar()
    await tocarE(app, sessao.encerrar)
    expect(textoDe(app)).toContain(sessao.fim.titulo)
    expect(await historico()).toEqual([])
  })

  it('dois toques rápidos não pulam a brincadeira seguinte', async () => {
    const app = await comecar()
    await act(async () => {
      const botao = todos(app, 'Pressable').find((no) => nomeDe(no) === sessao.proxima)!
      const apertar = botao.props.onPress as () => void
      apertar()
      apertar()
    })
    await esperarOBanco()
    expect(textoDe(app)).toContain(sessao.etapa(2, 3))
  })

  it('volta na mesma brincadeira depois de fechar o app', async () => {
    const app = await comecar()
    await tocarE(app, sessao.proxima)
    await desmontarTudo()

    const deNovo = await abrir('/juntos')
    expect(textoDe(deNovo)).toContain(juntos.aberta.titulo)
    // Com uma aberta, não há como começar outra.
    expect(botoes(deNovo)).not.toContain(juntos.comecar)
    await tocarE(deNovo, juntos.aberta.retomar)
    expect(textoDe(deNovo)).toContain(sessao.etapa(2, 3))
    expect(textoDe(deNovo)).toContain(catalogo[1]!.convite)
  })

  it('o Voltar do Android faz uma pausa, e no fim leva ao início', async () => {
    const app = await comecar()
    await act(async () => void expect(apertarVoltar()).toBe(true))
    expect(textoDe(app)).toContain(sessao.pausada)
    expect(aparelho.rota).toBe('/sessao')
    await tocarE(app, sessao.retomar)
    expect(todos(app, 'Modal')).toEqual([])

    await tocarE(app, sessao.encerrar)
    await act(async () => void expect(apertarVoltar()).toBe(true))
    expect(aparelho.rota).toBe('/')
  })

  it('o gesto da borda do iPhone não fecha a sessão', async () => {
    const app = await comecar()
    expect(todos(app, 'Opcoes')[0]!.props.options).toEqual({ gestureEnabled: false })
  })

  it('uma brincadeira que saiu do catálogo pode ser pulada, e o fim não inventa uma ideia', async () => {
    await repositorios.sessoes.comecar(['ja-saiu', 'tambem-saiu', 'saiu-ha-tempo'])
    const app = await abrir('/sessao')
    expect(textoDe(app)).toContain(sessao.indisponivel)
    expect(botoes(app)).not.toContain(sessao.proxima)
    await tocarE(app, sessao.pular, sessao.pular, sessao.pular)
    expect(textoDe(app)).toContain(sessao.fim.titulo)
    expect(textoDe(app)).not.toContain(sessao.fim.ideia)
    expect(await historico()).toEqual([])
  })

  it('se não der para guardar, avisa, fica na brincadeira e deixa sair', async () => {
    const app = await comecar()
    vi.spyOn(conexao, 'runAsync').mockRejectedValueOnce(new Error('disco cheio'))
    await tocarE(app, sessao.proxima)
    expect(textoDe(app)).toContain(sessao.naoGuardou)
    expect(textoDe(app)).toContain(sessao.etapa(1, 3))
    expect(botoes(app)).toContain(sessao.fim.voltar)
    await tocarE(app, sessao.proxima)
    expect(textoDe(app)).toContain(sessao.etapa(2, 3))
    expect(textoDe(app)).not.toContain(sessao.naoGuardou)
  })

  it('se não der para ler, avisa em vez de dizer que não há sessão', async () => {
    await repositorios.sessoes.comecar(ids(0, 1, 2))
    vi.spyOn(conexao, 'getAllAsync').mockRejectedValueOnce(new Error('disco'))
    const app = await abrir('/sessao')
    expect(textoDe(app)).toContain(comum.naoLeu)
    expect(aparelho.rota).toBe('/sessao')
    await tocarE(app, IDIOMAS['pt-BR'].banco.tentarDeNovo)
    expect(textoDe(app)).toContain(sessao.etapa(1, 3))
  })
})

describe('o aviso da segunda sessão do dia', () => {
  const agora = (dia: number, hora: number, minuto = 0) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 2, dia, hora, minuto))
  }
  const avisa = (app: TestInstance) => textoDe(app).includes(juntos.segundaSessao)
  /** Sai para outra aba e volta, como quem reabre a preparação. */
  const voltarAJuntos = async () => {
    await act(async () => mudarFoco(false))
    await act(async () => mudarFoco(true))
    await esperarOBanco()
  }

  it('aparece na preparação, não impede de começar e não vai para a tela da criança', async () => {
    agora(10, 9)
    const app = await abrir()
    expect(avisa(app)).toBe(false)
    await tocarE(app, juntos.comecar, sessao.proxima, sessao.encerrar)
    expect(avisa(app)).toBe(false)

    aparelho.rota = '/juntos'
    await act(async () => aparelho.mudou())
    await esperarOBanco()
    expect(avisa(app)).toBe(true)
    await tocarE(app, juntos.comecar)
    expect(aparelho.rota).toBe('/sessao')
    expect(textoDe(app)).toContain(sessao.etapa(1, 3))
    expect(avisa(app)).toBe(false)
  })

  it('some no dia seguinte, também com o app aberto desde a véspera', async () => {
    agora(10, 23)
    await repositorios.sessoes.comecar(ids(0, 1, 2))
    await repositorios.sessoes.marcar(0, 'feita')
    await repositorios.sessoes.encerrar()
    const app = await abrir()
    expect(avisa(app)).toBe(true)
    agora(11, 0, 5)
    await voltarAJuntos()
    expect(avisa(app)).toBe(false)
  })

  it('some à meia-noite com a preparação aberta, sem mexer no que já foi escolhido', async () => {
    agora(10, 23, 59)
    await repositorios.sessoes.comecar(ids(0, 1, 2))
    await repositorios.sessoes.marcar(0, 'feita')
    await repositorios.sessoes.encerrar()
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    const app = await abrir()
    expect(avisa(app)).toBe(true)
    await tocarE(app, juntos.outraCombinacao)
    await act(async () => vi.advanceTimersByTime(61_000))
    await esperarOBanco()
    expect(avisa(app)).toBe(false)
    await tocarE(app, juntos.comecar)
    expect(await emAndamento()).toEqual(ids(3, 4, 5))
  })

  it('conta no dia em que a sessão começou, mesmo que termine depois da meia-noite', async () => {
    agora(10, 23, 55)
    const app = await abrir()
    await tocarE(app, juntos.comecar)
    agora(11, 0, 5)
    await tocarE(app, sessao.proxima, sessao.encerrar)
    expect((await repositorios.sessoes.listar())[0]!.dia).toBe('2026-03-10')
    await desmontarTudo()
    expect(avisa(await abrir('/juntos'))).toBe(false)
  })

  it('não conta uma sessão em que nada foi feito', async () => {
    const app = await abrir()
    await tocarE(app, juntos.comecar, sessao.pular, sessao.encerrar)
    await desmontarTudo()
    expect(avisa(await abrir('/juntos'))).toBe(false)
  })
})

describe('o som', () => {
  const NOTA = 'um-som-uma-pausa'
  const tocarNaNota = (app: TestInstance) =>
    tocarE(app, catalogo.find(({ id }) => id === NOTA)!.convite)

  beforeEach(() => repositorios.sessoes.comecar([NOTA, ...ids(0, 1)]))

  it('não existe enquanto o adulto não liga', async () => {
    const app = await abrir('/sessao')
    await tocarNaNota(app)
    expect(audio).toMatchObject({ ouvido: [], modo: null, tocadores: 0 })
  })

  it('segue a escolha dos Ajustes, sem fechar a sessão', async () => {
    await repositorios.ajustes.mudar({ som: true })
    const app = await abrir('/sessao')
    expect(audio.ouvido).toEqual([])
    await tocarNaNota(app)
    expect(audio.ouvido).toEqual(['nota'])

    await repositorios.ajustes.mudar({ som: false })
    await act(async () => mudarFoco(false))
    await act(async () => mudarFoco(true))
    await esperarOBanco()
    expect(audio.tocadores).toBe(0)
    await tocarNaNota(app)
    await tocarNaNota(app)
    expect(audio.ouvido).toEqual(['nota'])
  })
})
