import { act } from 'react'
import { View } from 'react-native'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { listarBrincadeiras, listarMicroaulas } from '@/conteudo'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import type { IdiomaLiberado } from '@/domain/conteudo'
import { FAIXAS_ETARIAS, type FaixaEtaria } from '@/domain/faixa-etaria'
import { ABAS } from '@/features/navegacao/abas'
import { BarraDeAbas } from '@/features/navegacao/BarraDeAbas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { mudarFoco } from '../../../tests/apoio/foco'
import { medir } from '../../../tests/apoio/medir'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { mudarSituacaoDoApp, sistema } from '../../../tests/apoio/react-native'
import { margens } from '../../../tests/apoio/react-native-safe-area-context'
import {
  achar,
  desmontarTudo,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import { TelaInicial } from './TelaInicial'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
const router = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('expo-router', async () => ({
  ...(await import('../../../tests/apoio/foco')),
  useRouter: () => router,
}))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

const [primeira, segunda] = listarMicroaulas('2_a_3', 'pt-BR') as [
  ReturnType<typeof listarMicroaulas>[0],
  ReturnType<typeof listarMicroaulas>[0],
]

let repositorios: Repositorios

/** Passa o tempo e deixa as leituras terminarem. */
const passar = (ms = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
    // Cada comando do banco leva uma volta de setImmediate, que não é de mentira.
    for (let volta = 0; volta < 20; volta++) await new Promise((seguir) => setImmediate(seguir))
  })

const abas = {
  state: { index: 0, routes: ABAS.map(({ rota }) => ({ key: rota, name: rota })) },
  emitter: { emit: () => ({ defaultPrevented: false }) },
  navigateToTab: () => {},
} as unknown as Parameters<typeof BarraDeAbas>[0]

/** A tela com a barra das abas embaixo, como no app, para medir o que sobra. */
async function abrir(faixa: FaixaEtaria = '2_a_3') {
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil perfil={{ apelido: null, faixa }}>
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <TelaInicial />
          </View>
          <BarraDeAbas {...abas} />
        </View>
      </ComPerfil>
    </PreferenciasProvider>,
  )
  await passar()
  return tela
}

beforeEach(async () => {
  vi.clearAllMocks()
  escolher()
  mudarFoco(true)
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
  vi.setSystemTime(new Date(2026, 2, 10, 23, 59, 0))
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, { novoId: () => 'id', agora: () => new Date() })
  aparelho.repositorios = repositorios
  await repositorios.perfil.guardar({ apelido: null, faixa: '2_a_3' })
})

afterEach(async () => {
  await desmontarTudo()
  vi.useRealTimers()
})

describe('a ideia de hoje', () => {
  it('aparece no início, e outra fica no lugar dela', async () => {
    const tela = await abrir()
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
    for (const { id, ideia } of [primeira, segunda]) {
      await act(async () => mudarFoco(false))
      await repositorios.microaulas.tentarHoje(id)
      await act(async () => mudarFoco(true))
      await passar()
      expect(textoDe(tela)).toContain(ideia)
    }
    expect(textoDe(tela)).not.toContain(primeira.ideia)
  })

  it('some à meia-noite com o app aberto, e não volta', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    await passar(59_000)
    expect(textoDe(tela)).toContain(primeira.ideia)
    await passar(1_000)
    expect(textoDe(tela)).not.toContain('Ideia de hoje')

    // A escolhida no dia novo some na meia-noite seguinte: o relógio continua armado.
    await repositorios.microaulas.tentarHoje(segunda.id)
    await act(async () => mudarSituacaoDoApp('active'))
    await passar()
    expect(textoDe(tela)).toContain(segunda.ideia)
    await passar(24 * 60 * 60 * 1000)
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
  })

  it('some ao voltar do segundo plano em outro dia, mesmo com o relógio parado', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    await act(async () => mudarSituacaoDoApp('background'))
    // Muda a hora sem disparar nenhum relógio, como em um aparelho que dormiu.
    vi.setSystemTime(new Date(2026, 2, 11, 7))
    expect(textoDe(tela)).toContain(primeira.ideia)
    await act(async () => mudarSituacaoDoApp('active'))
    await passar()
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
  })

  it('some à meia-noite mesmo que o banco falhe na hora', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    vi.spyOn(repositorios.microaulas, 'ideiaDeHoje').mockRejectedValue(new Error('disco'))
    await passar(60_000)
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(textoDe(tela)).not.toContain(primeira.ideia)
  })

  it.each(['Fizemos', 'Tirar de hoje'])(
    '“%s” tira a ideia, sem deixar histórico',
    async (botao) => {
      await repositorios.microaulas.tentarHoje(primeira.id)
      const leituras = await repositorios.microaulas.leituras()
      const tela = await abrir()
      await tocar(tela, 'Pressable', botao)
      await passar()
      expect(textoDe(tela)).not.toContain(primeira.ideia)
      expect(textoDe(tela)).toContain('A ideia saiu da tela inicial.')
      expect(await repositorios.microaulas.ideiaDeHoje()).toBeNull()
      // A leitura já contava antes do toque, e nada mais foi anotado.
      expect(await repositorios.microaulas.leituras()).toEqual(leituras)

      // Uma ideia nova aparece no lugar do aviso.
      await act(async () => mudarFoco(false))
      await repositorios.microaulas.tentarHoje(segunda.id)
      await act(async () => mudarFoco(true))
      await passar()
      expect(textoDe(tela)).toContain(segunda.ideia)
      expect(textoDe(tela)).not.toContain('A ideia saiu')
    },
  )

  it('se não der para tirar, avisa, e a ideia continua', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    vi.spyOn(repositorios.microaulas, 'tirarIdeia').mockRejectedValueOnce(new Error('disco'))
    const tela = await abrir()
    await tocar(tela, 'Pressable', 'Fizemos')
    await passar()
    expect(textoDe(tela)).toContain('Não foi possível salvar agora.')
    expect(textoDe(tela)).toContain(primeira.ideia)
  })
})

const botoes = (tela: Parameters<typeof todos>[0]) => todos(tela, 'Pressable').map(nomeDe)
const TRES = listarBrincadeiras('2_a_3', 'pt-BR')
  .slice(0, 3)
  .map(({ id }) => id)

describe('os caminhos', () => {
  it.each([
    ['Ler a microaula', { pathname: '/microaula/[id]', params: { id: primeira.id } }],
    ['Sono', { pathname: '/novo-registro', params: { tema: 'sono' } }],
    ['Momento difícil', { pathname: '/novo-registro', params: { tema: 'momento_dificil' } }],
    ['Ver diário', '/diario'],
    ['Ver brincadeiras', '/juntos'],
    ['Ver resumo', '/resumo'],
  ])('“%s” abre a tela certa', async (botao, rota) => {
    await tocar(await abrir(), 'Pressable', botao)
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(rota)
  })

  it('a microaula do dia só muda no dia seguinte ao da leitura', async () => {
    await repositorios.microaulas.marcarLida(primeira.id)
    const tela = await abrir()
    expect(textoDe(tela)).toContain(primeira.titulo)
    await passar(60_000)
    expect(textoDe(tela)).toContain(segunda.titulo)
  })

  it('sem conseguir ler o banco, a microaula e os caminhos continuam ali', async () => {
    vi.spyOn(repositorios.microaulas, 'leituras').mockRejectedValue(new Error('disco'))
    const tela = await abrir()
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(botoes(tela)).toEqual(expect.arrayContaining(['Ler a microaula', 'Sono']))
  })
})

describe('uma sessão em andamento', () => {
  it('aparece com a brincadeira da vez e volta para ela', async () => {
    await repositorios.sessoes.comecar(TRES)
    await repositorios.sessoes.marcar(0, 'feita')
    const tela = await abrir()
    expect(textoDe(tela)).toContain('Sessão em andamentoBrincadeira 2 de 3')
    expect(botoes(tela)).not.toContain('Ver brincadeiras')
    await tocar(tela, 'Pressable', 'Continuar a sessão')
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith('/sessao')
  })

  it('não aparece se não houver nenhuma', async () => {
    expect(textoDe(await abrir())).not.toContain('Sessão em andamento')
  })
})

it('abaixo de 2 anos, nada convida a criança, nem uma sessão que ficou aberta', async () => {
  await repositorios.sessoes.comecar(TRES)
  // Só a tela sabe da faixa nova: no app, o repositório já teria encerrado a sessão.
  const tela = await abrir('abaixo_de_2')
  const inicio = textoDe(todos(tela, 'ScrollView')[0]!)
  expect(inicio).not.toMatch(/Juntos|brincadeira(s)? curta|Sessão|Brincadeira/)
  expect(inicio).toContain('Nesta idade, só o adulto usa o app.')
  expect(botoes(tela)).toEqual(
    expect.arrayContaining(['Ler a microaula', 'Sono', 'Ver diário', 'Ver resumo']),
  )
})

// A conta usa o motor de layout do React Native e as medidas das fontes do app. Não substitui um aparelho.
describe('em 320 × 568, a ação principal aparece sem rolar', () => {
  const normais = { ...margens }
  const largura = sistema.largura
  afterEach(() => {
    Object.assign(margens, normais)
    sistema.largura = largura
  })

  it.each([
    ['iPhone com botão de início', { top: 20, bottom: 0 }],
    ['Android com três botões', { top: 24, bottom: 48 }],
  ])('%s, com qualquer microaula, nos dois idiomas e em todas as faixas', async (_nome, bordas) => {
    Object.assign(margens, bordas)
    sistema.largura = 320
    // Tudo o que pode aparecer junto, para nada empurrar o botão.
    await repositorios.sessoes.comecar(TRES)
    await repositorios.microaulas.tentarHoje(primeira.id)
    const leituras = vi.spyOn(repositorios.microaulas, 'leituras')

    for (const [idioma, botao] of [
      ['pt-BR', 'Ler a microaula'],
      ['en-CA', 'Read the mini lesson'],
    ] as [IdiomaLiberado, string][]) {
      for (const faixa of FAIXAS_ETARIAS) {
        const aulas = listarMicroaulas(faixa, idioma)
        for (const [posicao, { titulo }] of aulas.entries()) {
          escolher({ idioma })
          leituras.mockResolvedValue(
            aulas.slice(0, posicao).map(({ id }) => ({ microaula: id, dia: '2026-03-01' })),
          )
          const tela = await abrir(faixa)
          expect(textoDe(tela)).toContain(titulo)
          const caixa = medir(todos(tela, 'View')[0]!, { largura: 320, altura: 568 })
          const rolagem = caixa(todos(tela, 'ScrollView')[0]!)
          const acao = caixa(achar(tela, 'Pressable', botao))
          expect(acao.base).toBeLessThanOrEqual(rolagem.base)
          expect(acao.topo).toBeGreaterThanOrEqual(rolagem.topo)
          expect(acao.direita).toBeLessThanOrEqual(320)
          await desmontarTudo()
        }
      }
    }
  })
})
