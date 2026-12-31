import { describe, expect, it } from 'vitest'

import { IDIOMAS_LIBERADOS } from '@/domain/conteudo'
import { frCA } from './fr-CA.piloto'
import { TEXTOS_DO_PILOTO } from './index.piloto'

const TODOS = { ...TEXTOS_DO_PILOTO, 'fr-CA': frCA }

const folhas = (textos: object, antes = ''): [string, unknown][] =>
  Object.entries(textos).flatMap(([chave, valor]) =>
    typeof valor === 'object' ? folhas(valor, `${antes}${chave}.`) : [[antes + chave, valor]],
  )
const escritos = (textos: object) =>
  folhas(textos).map(([chave, valor]) => [
    chave,
    typeof valor === 'function' ? String(valor('«0»', '«1»')) : String(valor),
  ])

it('só os idiomas liberados entram no pacote', () => {
  expect(Object.keys(TEXTOS_DO_PILOTO)).toEqual([...IDIOMAS_LIBERADOS])
})

it.each(['en-CA', 'fr-CA'] as const)('nada falta nem ficou em português em %s', (idioma) => {
  const portugues = new Map(escritos(TODOS['pt-BR']) as [string, string][])
  for (const [chave, texto] of escritos(TODOS[idioma]) as [string, string][]) {
    expect(texto.trim(), chave).not.toBe('')
    expect(texto, chave).not.toBe(portugues.get(chave))
    for (const marca of ['«0»', '«1»'])
      expect(texto.includes(marca), chave).toBe(portugues.get(chave)!.includes(marca))
  }
})

// Outras pessoas podem ver o aviso com a tela bloqueada: docs/drafts/perguntas-v1.md, Q25.
describe('o aviso', () => {
  it.each([
    ['pt-BR', 'FocusFoxFun: como foi a semana?'],
    ['en-CA', 'FocusFoxFun: how was your week?'],
    ['fr-CA', 'FocusFoxFun : comment s’est passée la semaine?'],
  ] as const)('em %s diz só isto', (idioma, texto) => {
    expect(TODOS[idioma].lembrete.aviso).toBe(texto)
    // A explicação promete exatamente o que o aviso mostra.
    expect(TODOS[idioma].lembrete.explicacao).toContain(texto)
  })
})
