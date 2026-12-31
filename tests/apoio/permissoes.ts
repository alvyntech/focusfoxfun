import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { raiz } from './projeto'

const PEDIDO = /<uses-permission\b[^>]*android:name="([^"]+)"[^>]*>/g

export const pedidas = (manifesto: string) =>
  [...manifesto.matchAll(PEDIDO)].map(([, nome]) => nome!)

/** As que o Gradle tira do release, venham do app ou de uma biblioteca. */
export const retiradasDoRelease = (projeto: string) =>
  [
    ...readFileSync(join(projeto, 'android/app/src/release/AndroidManifest.xml'), 'utf8').matchAll(
      PEDIDO,
    ),
  ]
    .filter(([pedido]) => pedido.includes('tools:node="remove"'))
    .map(([, nome]) => nome!)

/**
 * As das bibliotecas com código em node_modules, menos as que este pacote não compila. As que o Gradle baixa
 * prontas não aparecem aqui.
 */
export function dasBibliotecas(projeto: string): string[] {
  const { packages } = JSON.parse(readFileSync(join(projeto, 'package-lock.json'), 'utf8')) as {
    packages: object
  }
  const gradle = readFileSync(join(projeto, 'android/settings.gradle'), 'utf8')
  const [, fora = ''] = /^expoAutolinking\.exclude = \[(.*)\]$/m.exec(gradle) ?? []
  return Object.keys(packages)
    .filter((pacote) => pacote.startsWith('node_modules/'))
    .filter((pacote) => !fora.includes(`'${pacote.slice('node_modules/'.length)}'`))
    .flatMap((pacote) =>
      ['main', 'release'].map((tipo) =>
        join(raiz, pacote, 'android/src', tipo, 'AndroidManifest.xml'),
      ),
    )
    .filter(existsSync)
    .flatMap((manifesto) => pedidas(readFileSync(manifesto, 'utf8')))
}
