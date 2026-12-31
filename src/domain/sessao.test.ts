import { describe, expect, it } from 'vitest'

import { brincadeiraDaIdeia, outraCombinacao, type SituacaoDaEtapa } from './sessao'

describe('outra combinação', () => {
  const catalogo = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

  it.each([
    [[], ['a', 'b', 'c']],
    [
      ['a', 'b', 'c'],
      ['d', 'e', 'f'],
    ],
    [
      ['d', 'e', 'f'],
      ['g', 'a', 'b'],
    ],
    [['saiu-do-catalogo'], ['a', 'b', 'c']],
  ])('depois de %j vem %j', (escolhidas, esperada) => {
    expect(outraCombinacao(catalogo, escolhidas)).toEqual(esperada)
  })
})

describe('a ideia para depois', () => {
  it.each<[string, SituacaoDaEtapa[], string]>([
    ['a última feita', ['feita', 'feita', 'pulada'], 'b'],
    ['a que estava na tela, sem nenhuma feita', ['pulada', 'a_fazer', 'a_fazer'], 'b'],
    ['a última, quando as três foram puladas', ['pulada', 'pulada', 'pulada'], 'c'],
  ])('vem da brincadeira certa: %s', (_caso, situacoes, esperada) => {
    const etapas = situacoes.map((situacao, i) => ({ brincadeira: 'abc'[i]!, situacao }))
    expect(brincadeiraDaIdeia(etapas)).toBe(esperada)
  })
})
