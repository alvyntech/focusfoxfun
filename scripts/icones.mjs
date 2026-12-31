// Gera os ícones do app a partir de docs/prototype/marca/. Uso: npm run icones
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const LADO = 1024
// O Android pode recortar tudo o que passa do círculo central de 66 dos 108 dp da camada. O desenho
// do protótipo passa um pouco, então a rabiola seria cortada em alguns aparelhos.
const ESCALA_NO_ANDROID = 0.82

const raiz = fileURLToPath(new URL('..', import.meta.url))
const ler = (nome) => readFileSync(`${raiz}docs/prototype/marca/${nome}.svg`, 'utf8')

const reduzir = (svg) => {
  const margem = (LADO * (1 - ESCALA_NO_ANDROID)) / 2
  return svg
    .replace(
      '</title>',
      `</title><g transform="translate(${margem} ${margem}) scale(${ESCALA_NO_ANDROID})">`,
    )
    .replace('</svg>', '</g></svg>')
}

const icones = {
  icone: ler('icone'),
  'icone-android-frente': reduzir(ler('android-foreground')),
  'icone-android-mono': reduzir(ler('android-mono')),
}

const pasta = `${raiz}assets/marca/`
mkdirSync(pasta, { recursive: true })
for (const [nome, svg] of Object.entries(icones)) {
  const png = new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng()
  writeFileSync(`${pasta}${nome}.png`, png)
}
