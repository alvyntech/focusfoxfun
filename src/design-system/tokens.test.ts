import { describe, expect, it } from 'vitest'

import { contraste } from '../../tests/apoio/contraste'
import { ESCALAS_ANDROID, spParaDp } from '../../tests/apoio/escala-android'
import {
  ALVO_INFANTIL,
  CORES,
  estiloDaLetra,
  TEXTO,
  TOQUE_MINIMO,
  type Cor,
  type VarianteDeTexto,
} from './tokens'

// Texto: 4,5:1 (WCAG 1.4.3).
const TEXTOS: [Cor, Cor[]][] = [
  ['texto', ['fundo', 'cartao', 'suave', 'destaqueSuave']],
  ['textoSecundario', ['fundo', 'cartao', 'suave', 'destaqueSuave']],
  ['destaque', ['fundo', 'cartao', 'suave', 'destaqueSuave']],
  ['textoSobreAcao', ['acao', 'acaoPressionada', 'acaoPerigo', 'acaoPerigoPressionada']],
  ['positivo', ['positivoSuave', 'cartao', 'fundo']],
  ['atencao', ['atencaoSuave', 'cartao']],
  ['perigo', ['fundo', 'cartao', 'suave']],
  ['texto', ['ceu', 'ceuFim']],
  ['textoSobreCeu', ['ceu', 'ceuFim']],
  ['destaque', ['ceu', 'ceuFim']],
]

// Controles e ícones: 3:1 (WCAG 1.4.11).
const CONTROLES: [Cor, Cor[]][] = [
  ['contorno', ['fundo', 'cartao', 'suave', 'destaqueSuave']],
  // A bolinha do Alternador sobre o trilho, ligado e desligado.
  ['cartao', ['destaque', 'contorno']],
]

const pares = (lista: [Cor, Cor[]][], minimo: number) =>
  lista.flatMap(([frente, fundos]) => fundos.map((fundo) => [frente, fundo, minimo] as const))

describe.each(['claro', 'escuro'] as const)('contraste no tema %s', (modo) => {
  it.each([...pares(TEXTOS, 4.5), ...pares(CONTROLES, 3)])(
    '%s sobre %s chega a %s:1',
    (frente, fundo, minimo) => {
      const cores = CORES[modo]
      expect(contraste(cores[frente], cores[fundo])).toBeGreaterThanOrEqual(minimo)
    },
  )
})

it('mede o contraste como a WCAG', () => {
  expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5)
  expect(contraste('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
})

it('o alvo de toque cobre 48 dp e 44 pt', () => {
  expect(TOQUE_MINIMO).toBeGreaterThanOrEqual(48)
})

it.each([
  ['Android, 1 dp = 1/160 de polegada', 160],
  ['iPhone SE e iPad mini, 326 ppi em 2x', 326 / 2],
  // 375 pt em 1080 pixels, a 476 ppi.
  ['iPhone 13 mini', 375 / (1080 / 476)],
])('o alvo da criança tem pelo menos 2 cm: %s', (_tela, pontosPorPolegada) => {
  expect((ALVO_INFANTIL / pontosPorPolegada) * 2.54).toBeGreaterThanOrEqual(2)
})

it('converte sp como o Android 14', () => {
  expect(spParaDp(20, 2)).toBe(34)
  expect(spParaDp(26, 2)).toBeCloseTo(36.67, 2)
})

// Altura natural da Inter: ascent 1984 e descent 494, em 2048 unidades. Sem lineHeight, é ela que vale.
const ALTURA_DA_INTER = (1984 + 494) / 2048

it.each(Object.entries(TEXTO))(
  'a linha do texto %s cabe a letra em toda escala',
  (_nome, texto) => {
    if (!('lineHeight' in texto)) return
    const { fontSize, lineHeight } = texto
    expect(lineHeight / fontSize).toBeGreaterThanOrEqual(ALTURA_DA_INTER)
    for (const escala of ESCALAS_ANDROID) {
      const proporcao = spParaDp(lineHeight, escala) / spParaDp(fontSize, escala)
      expect(proporcao, `letra em ${escala}`).toBeGreaterThanOrEqual(ALTURA_DA_INTER)
    }
  },
)

describe.each(Object.keys(TEXTO) as VarianteDeTexto[])('“Texto maior” em %s', (variante) => {
  it('aumenta a letra e, no tamanho normal do aparelho, a linha junto', () => {
    const { fontSize, lineHeight }: { fontSize: number; lineHeight?: number } = TEXTO[variante]
    const maior = estiloDaLetra(variante, true, 1)
    expect(maior.fontSize).toBeGreaterThan(fontSize)
    expect(maior.fontFamily).toBe(TEXTO[variante].fontFamily)
    if (lineHeight) {
      expect(maior.lineHeight! / maior.fontSize).toBeCloseTo(lineHeight / fontSize, 5)
    }
    expect(estiloDaLetra(variante, false, 2)).toEqual(TEXTO[variante])
  })

  it('a linha cabe a letra em toda escala do Android', () => {
    for (const escala of ESCALAS_ANDROID) {
      const { fontSize, lineHeight } = estiloDaLetra(variante, true, escala)
      if (!lineHeight) continue
      const proporcao = spParaDp(lineHeight, escala) / spParaDp(fontSize, escala)
      expect(proporcao, `letra em ${escala}`).toBeGreaterThanOrEqual(ALTURA_DA_INTER)
    }
  })
})
