import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { FaixaEtaria } from '@/domain/faixa-etaria'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { contraste } from '../../../tests/apoio/contraste'
import { fundoDe } from '../../../tests/apoio/fundo'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { Platform, sistema } from '../../../tests/apoio/react-native'
import { margens } from '../../../tests/apoio/react-native-safe-area-context'
import { achar, estiloDe, renderizar, textoDe, tocar, todos } from '../../../tests/apoio/renderizar'
import { ABAS } from './abas'
import { BarraDeAbas } from './BarraDeAbas'

vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))

const navigateToTab = vi.fn()
const emit = vi.fn()

beforeEach(() => {
  escolher()
  vi.clearAllMocks()
  emit.mockReturnValue({ defaultPrevented: false })
  Object.assign(sistema, { modo: 'light', fontScale: 1, largura: 360 })
  Object.assign(margens, { left: 0, right: 0 })
  Platform.OS = 'android'
})

function abrir(index: number, faixa: FaixaEtaria = '2_a_3') {
  const routes = ABAS.map(({ rota }) => ({ key: `chave-${rota}`, name: rota }))
  return renderizar(
    <PreferenciasProvider>
      <ComPerfil perfil={{ apelido: null, faixa }}>
        <BarraDeAbas
          state={{ index, routes }}
          emitter={{ emit } as never}
          navigateToTab={navigateToTab}
        />
      </ComPerfil>
    </PreferenciasProvider>,
  )
}

const NOMES = ['Início', 'Juntos', 'Microaulas', 'Diário', 'Resumo']

describe.each(NOMES.map((nome, index) => ({ nome, index })))('em $nome', ({ nome, index }) => {
  it('o leitor de tela ouve a aba atual, e só ela, como selecionada', async () => {
    const barra = await abrir(index)
    const abas = todos(barra, 'Pressable').filter((no) => no.props.accessibilityRole === 'tab')
    expect(abas.map(textoDe)).toEqual(NOMES)
    const selecionadas = abas.filter(
      (no) => (no.props.accessibilityState as { selected: boolean }).selected,
    )
    expect(selecionadas.map(textoDe)).toEqual([nome])
  })

  it('a aba atual tem um traço, e não só outra cor', async () => {
    const comTraco = todos(await abrir(index), 'Pressable').filter((item) =>
      todos(item, 'View').some((no) => {
        const { height, backgroundColor } = estiloDe(no)
        return height === 3 && backgroundColor !== 'transparent'
      }),
    )
    expect(comTraco.map(textoDe)).toEqual([nome])
  })
})

it('no iPhone, o rótulo diz a posição, porque o papel de aba não é anunciado', async () => {
  Platform.OS = 'ios'
  const aba = achar(await abrir(3), 'Pressable', 'Diário, aba 4 de 5')
  expect(aba.props.accessibilityRole).toBe('button')
  expect(aba.props.accessibilityState).toEqual({ selected: true })
})

describe('abaixo de 2 anos', () => {
  it('Juntos sai da barra, e as outras abas continuam certas', async () => {
    const barra = await abrir(3, 'abaixo_de_2')
    expect(todos(barra, 'Pressable').map(textoDe)).toEqual(NOMES.filter((n) => n !== 'Juntos'))
    expect(achar(barra, 'Pressable', 'Diário').props.accessibilityState).toEqual({ selected: true })
    await tocar(barra, 'Pressable', 'Microaulas')
    expect(navigateToTab).toHaveBeenCalledExactlyOnceWith('chave-microaulas')
  })

  it('no iPhone, a conta das abas não inclui Juntos', async () => {
    Platform.OS = 'ios'
    achar(await abrir(3, 'abaixo_de_2'), 'Pressable', 'Diário, aba 3 de 4')
  })
})

it('tocar em outra aba leva até ela, e tocar na atual não', async () => {
  const barra = await abrir(0)
  await tocar(barra, 'Pressable', 'Resumo')
  expect(navigateToTab).toHaveBeenCalledExactlyOnceWith('chave-resumo')
  await tocar(barra, 'Pressable', 'Início')
  expect(navigateToTab).toHaveBeenCalledOnce()
  expect(emit).toHaveBeenCalledTimes(2)
})

it.each(['light', 'dark'] as const)('contraste AA no modo %s', async (modo) => {
  sistema.modo = modo
  const barra = await abrir(0)
  for (const pressed of [false, true]) {
    for (const texto of todos(barra, 'Text')) {
      const cor = estiloDe(texto).color as string
      expect(contraste(cor, fundoDe(texto, pressed)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
    }
    for (const icone of todos(barra, 'Svg')) {
      const cor = icone.props.stroke as string
      expect(contraste(cor, fundoDe(icone, pressed)), 'ícone').toBeGreaterThanOrEqual(3)
    }
  }
})

describe('letra grande e telas estreitas', () => {
  it.each([320, 360, 820])('com %i de largura, as cinco ficam em colunas com ícone', async (l) => {
    sistema.largura = l
    expect(todos(await abrir(0), 'Svg')).toHaveLength(5)
  })

  it.each([1.3, 2, 3.1])('em %f vezes, os itens podem quebrar em linhas', async (fontScale) => {
    sistema.fontScale = fontScale
    const barra = await abrir(0)
    expect(todos(barra, 'Svg')).toHaveLength(0)
    const [abas] = todos(barra, 'View').filter((no) => no.props.accessibilityRole === 'tablist')
    expect(estiloDe(abas!)).toMatchObject({ flexWrap: 'wrap' })
  })

  it('o texto maior do app conta junto com a letra do aparelho', async () => {
    Object.assign(sistema, { largura: 360, fontScale: 1.1 })
    expect(todos(await abrir(0), 'Svg')).toHaveLength(5)
    escolher({ textoMaior: true })
    expect(todos(await abrir(0), 'Svg')).toHaveLength(0)
  })

  it('as margens laterais da tela contam', async () => {
    Object.assign(sistema, { largura: 640, fontScale: 2 })
    expect(todos(await abrir(0), 'Svg')).toHaveLength(5)
    Object.assign(margens, { left: 48, right: 48 })
    expect(todos(await abrir(0), 'Svg')).toHaveLength(0)
  })

  it('todo item tem pelo menos 48 de lado', async () => {
    for (const item of todos(await abrir(0), 'Pressable')) {
      expect(estiloDe(item).minHeight).toBeGreaterThanOrEqual(48)
      expect(estiloDe(item).minWidth).toBeGreaterThanOrEqual(48)
    }
  })
})
