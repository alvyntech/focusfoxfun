import { readdirSync, readFileSync } from 'node:fs'
import type { TestInstance } from 'test-renderer'
import { beforeEach, describe, expect, it } from 'vitest'

import { contraste } from '../../../tests/apoio/contraste'
import { ancestrais, ehVeu, fundoDe } from '../../../tests/apoio/fundo'
import { Platform, sistema } from '../../../tests/apoio/react-native'
import { achar, estiloDe, renderizar, textoDe, tocar, todos } from '../../../tests/apoio/renderizar'
import { TelaDeComponentes } from './TelaDeComponentes'

// A tela interna tem todos os componentes e estados, então contraste, toque e letra
// grande são conferidos aqui de uma vez. Componente novo entra na tela e já nasce coberto.

beforeEach(() => {
  sistema.modo = 'light'
  sistema.fontScale = 1
  Platform.OS = 'ios'
})

const PASTA = new URL('../../design-system/', import.meta.url)

const abrir = () => renderizar(<TelaDeComponentes />)

/** Os ícones têm cor de tema. As ilustrações são decorativas e trazem as próprias cores. */
const icones = (tela: TestInstance) => todos(tela, 'Svg').filter(({ props }) => props.stroke)

async function abrirTudo() {
  const tela = await abrir()
  await tocar(tela, 'Pressable', 'Abrir diálogo')
  return tela
}

it('a tela mostra todos os componentes', async () => {
  Platform.OS = 'android'
  const tela = await abrirTudo()
  const doDesignSystem = readdirSync(PASTA)
    .filter((nome) => /^[A-Z].*\.tsx$/.test(nome))
    .map((nome) => nome.replace('.tsx', ''))
  const daTela = readFileSync(new URL('TelaDeComponentes.tsx', import.meta.url), 'utf8')
  // Só aparecem dentro de outros componentes.
  const internos = ['Icone', 'MensagemDeErro']
  for (const nome of doDesignSystem) {
    if (!internos.includes(nome)) expect(daTela).toContain(`<${nome}`)
  }

  expect(todos(tela, 'TextInput')).toHaveLength(4)
  expect(todos(tela, 'Modal')).toHaveLength(1)
  expect(todos(tela, 'Pressable').length).toBeGreaterThan(15)
  const estados = todos(tela, 'Pressable').map(({ props }) => props.accessibilityState)
  expect(estados).toContainEqual({ disabled: true, busy: false })
  expect(estados).toContainEqual({ disabled: true, busy: true })
})

it('todo alvo de toque tem pelo menos 48 de lado', async () => {
  const tela = await abrirTudo()
  const alvos = todos(tela, 'Pressable', 'TextInput').filter((alvo) => !ehVeu(alvo))
  for (const alvo of alvos) {
    const { minHeight, minWidth, height, width } = estiloDe(alvo)
    const nome = (alvo.props.accessibilityLabel as string | undefined) ?? textoDe(alvo)
    expect(minHeight, nome).toBeGreaterThanOrEqual(48)
    expect(minWidth, nome).toBeGreaterThanOrEqual(48)
    expect([height, width], nome).toEqual([undefined, undefined])
  }
})

describe.each(['light', 'dark'] as const)('tema %s', (modo) => {
  it.each([false, true])('contraste AA, com os botões pressionados: %s', async (pressed) => {
    sistema.modo = modo
    const tela = await abrirTudo()

    for (const texto of todos(tela, 'Text')) {
      const cor = estiloDe(texto).color as string
      expect(contraste(cor, fundoDe(texto, pressed)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
    }
    for (const icone of icones(tela)) {
      const cor = icone.props.stroke as string
      expect(contraste(cor, fundoDe(icone, pressed)), 'ícone').toBeGreaterThanOrEqual(3)
    }
    for (const campo of todos(tela, 'TextInput')) {
      const { color, backgroundColor, borderColor } = estiloDe(campo) as Record<string, string>
      const exemplo = campo.props.placeholderTextColor as string
      expect(contraste(color!, backgroundColor!)).toBeGreaterThanOrEqual(4.5)
      expect(contraste(exemplo, backgroundColor!)).toBeGreaterThanOrEqual(4.5)
      expect(contraste(borderColor!, fundoDe(campo, pressed))).toBeGreaterThanOrEqual(3)
      expect(contraste(borderColor!, backgroundColor!)).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('letra grande', () => {
  it('nenhum texto limita o tamanho nem corta linhas', async () => {
    const tela = await abrirTudo()
    for (const texto of todos(tela, 'Text', 'TextInput')) {
      expect(texto.props.allowFontScaling).not.toBe(false)
      expect(texto.props.maxFontSizeMultiplier).toBeUndefined()
      expect(texto.props.numberOfLines).toBeUndefined()
    }
  })

  it('nada em volta de um texto tem altura fixa', async () => {
    const tela = await abrirTudo()
    for (const texto of todos(tela, 'Text', 'TextInput')) {
      for (const item of [texto, ...ancestrais(texto)]) {
        const { height, maxHeight } = estiloDe(item)
        expect([height, maxHeight], textoDe(texto)).toEqual([undefined, undefined])
      }
    }
  })

  // Sem isto, o texto em uma linha com ícone empurra o resto para fora da tela.
  it('todo texto ao lado de outro elemento pode quebrar', async () => {
    const tela = await abrirTudo()
    for (const texto of todos(tela, 'Text')) {
      const pai = texto.parent!
      if (estiloDe(pai).flexDirection !== 'row') continue
      const { flex, flexShrink } = estiloDe(texto)
      expect(flex ?? flexShrink, textoDe(texto)).toBe(1)
    }
  })

  // O jeito das telas acima com a letra grande do aparelho, a do app e as duas somadas.
  it.each([
    [1, true],
    [2, false],
    [3.1, true],
  ])('em %f vezes, com texto maior: %s, nada corta e tudo pode quebrar', async (escala, maior) => {
    const tamanhos = (tela: TestInstance) =>
      todos(tela, 'Text', 'TextInput').map((no) => estiloDe(no).fontSize as number)
    const normais = tamanhos(await abrirTudo())
    sistema.fontScale = escala
    const tela = await abrirTudo()
    if (maior) await tocar(tela, 'Pressable', 'Texto maior')

    tamanhos(tela).forEach((tamanho, i) => {
      if (maior) expect(tamanho).toBeGreaterThan(normais[i]!)
      else expect(tamanho).toBe(normais[i])
    })
    for (const texto of todos(tela, 'Text', 'TextInput')) {
      for (const item of [texto, ...ancestrais(texto)]) {
        const { height, maxHeight } = estiloDe(item)
        expect([height, maxHeight], textoDe(texto)).toEqual([undefined, undefined])
      }
      const { flexDirection } = estiloDe(texto.parent!)
      const { flex, flexShrink } = estiloDe(texto)
      if (flexDirection === 'row') expect(flex ?? flexShrink, textoDe(texto)).toBe(1)
    }
  })

  it('com letra grande, o ícone sai do lado do texto nos botões, opções e alternadores', async () => {
    const direcao = async (escala: number, nome: string) => {
      sistema.fontScale = escala
      return estiloDe(achar(await abrir(), 'Pressable', nome)).flexDirection
    }
    for (const nome of ['Começar', 'Claro', 'Som']) {
      expect(await direcao(1, nome)).toBe('row')
      expect(await direcao(1.5, nome)).toBe('column')
    }
  })

  it('o ícone cresce com a letra, até o dobro', async () => {
    const tamanhos = async (fontScale: number) => {
      sistema.fontScale = fontScale
      return icones(await abrir()).map(({ props }) => props.width)
    }
    const normal = (await tamanhos(1)) as number[]
    expect(await tamanhos(1.5)).toEqual(normal.map((lado) => lado * 1.5))
    expect(await tamanhos(3.1)).toEqual(normal.map((lado) => lado * 2))
  })
})
