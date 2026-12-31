import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { gerarSons } from '../scripts/sons.mjs'

const PASTA = new URL('../assets/sons/', import.meta.url)
const sons = Object.entries(gerarSons())

it('os arquivos são os que o nosso script gera, e só eles', () => {
  // Falhou depois de mudar o script? Rode npm run sons.
  expect(readdirSync(PASTA).sort()).toEqual(sons.map(([nome]) => nome).sort())
  for (const [nome, conteudo] of sons) {
    expect(readFileSync(new URL(nome, PASTA)).equals(conteudo), nome).toBe(true)
  }
})

it.each(sons)('%s é curto e baixo, e começa e termina em silêncio', (_nome, conteudo) => {
  const dados = new Int16Array(Uint8Array.from(conteudo.subarray(44)).buffer)
  const pico = Math.max(...dados.map(Math.abs)) / 32767
  expect(dados.length / 22_050).toBeLessThan(1)
  expect(pico).toBeGreaterThan(0.2)
  expect(pico).toBeLessThanOrEqual(0.31)
  for (const ponta of [dados[0]!, dados.at(-1)!]) expect(Math.abs(ponta)).toBeLessThan(50)
})
