import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const codigo = ['app', 'src'].flatMap((pasta) =>
  readdirSync(`${raiz}${pasta}`, { recursive: true, encoding: 'utf8' })
    .filter((nome) => /\.tsx?$/.test(nome) && !/\.test\./.test(nome))
    .map((nome) => `${pasta}/${nome.replaceAll('\\', '/')}`),
)
const comTrecho = (trecho: RegExp) =>
  codigo.filter((arquivo) => trecho.test(readFileSync(`${raiz}${arquivo}`, 'utf8')))

// O fontScale só conhece a letra do aparelho. Uma tela que decidisse por ele ignoraria o “Texto maior”.
it('só useLetra lê a escala do aparelho, e só os tokens dizem o tamanho de uma letra', () => {
  expect(comTrecho(/\.fontScale\b|\bfontScale\b.*useWindowDimensions/)).toEqual([
    'src/design-system/useLetra.ts',
    'src/features/componentes/TelaDeComponentes.tsx', // Mostra o número, para quem testa.
  ])
  expect(comTrecho(/\bfontSize: *\d/)).toEqual(['src/design-system/tokens.ts'])
})
