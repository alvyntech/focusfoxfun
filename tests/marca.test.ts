import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { expect, it } from 'vitest'

const LADO = 1024
const raiz = fileURLToPath(new URL('..', import.meta.url))
const ler = (arquivo: string) => readFileSync(raiz + arquivo)

const { expo } = JSON.parse(ler('app.json').toString()) as {
  expo: {
    icon: string
    android: { adaptiveIcon: { foregroundImage: string; monochromeImage: string } }
  }
}
const { foregroundImage, monochromeImage } = expo.android.adaptiveIcon

/** A opacidade de cada pixel. O resvg lê o PNG, então não é preciso outra biblioteca. */
function opacidades(png: string) {
  const imagem = new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}"><image width="${LADO}" height="${LADO}" href="data:image/png;base64,${ler(png).toString('base64')}"/></svg>`,
  ).render().pixels
  return Array.from({ length: LADO * LADO }, (_, i) => imagem[i * 4 + 3]!)
}

it.each([expo.icon, foregroundImage, monochromeImage])('%s tem 1024 × 1024', (png) => {
  const cabecalho = ler(png)
  expect([cabecalho.readUInt32BE(16), cabecalho.readUInt32BE(20)]).toEqual([LADO, LADO])
})

// A App Store recusa ícone com transparência.
it('o ícone do iPhone é opaco', () => {
  expect(opacidades(expo.icon).every((opacidade) => opacidade === 255)).toBe(true)
})

// Das camadas de 108 dp, toda máscara mostra ao menos o círculo central de 66 dp.
it.each([foregroundImage, monochromeImage])('nenhuma máscara do Android corta %s', (png) => {
  const distancias = opacidades(png).map((opacidade, i) =>
    opacidade === 0
      ? 0
      : Math.hypot((i % LADO) + 0.5 - LADO / 2, Math.floor(i / LADO) + 0.5 - LADO / 2),
  )
  const raio = distancias.reduce((maior, distancia) => Math.max(maior, distancia), 0)
  expect(raio).toBeGreaterThan(0)
  expect(raio).toBeLessThanOrEqual((33 / 108) * LADO)
})
