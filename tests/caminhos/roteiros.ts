import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { consultar, reinstalar } from '../apoio/app'
import { mudarIdiomasDoAparelho } from '../apoio/expo-localization'
import { lerRoteiro, percorrer } from '../apoio/maestro'

// Os roteiros de .maestro/ passam pelas telas de verdade, passo a passo. Que eles passem em um aparelho, só o
// Maestro diz.
const PASTA = fileURLToPath(new URL('../../.maestro/', import.meta.url))

beforeEach(reinstalar)
afterAll(reinstalar)

describe('os roteiros do Maestro', () => {
  // O app abre em inglês nos emuladores, e o roteiro troca.
  describe.each(['en-US', 'pt-BR'])('com o aparelho em %s', (idioma) => {
    beforeEach(() => mudarIdiomasDoAparelho(idioma))

    it.each([
      ['adulto-com-bebe'],
      ['crianca-de-3-anos'],
      ['atualizacao-antes', 'atualizacao-depois'],
    ])('%s', async (...roteiros) => {
      for (const roteiro of roteiros) await percorrer(`${PASTA}${roteiro}.yaml`)
      expect(await consultar('SELECT * FROM registro')).not.toEqual([])
    })
  })

  it('todos os arquivos são do app', () => {
    const { expo } = JSON.parse(
      readFileSync(new URL('../../app.json', import.meta.url), 'utf8'),
    ) as { expo: { ios: { bundleIdentifier: string }; android: { package: string } } }
    const arquivos = readdirSync(PASTA, { recursive: true, encoding: 'utf8' }).filter((nome) =>
      nome.endsWith('.yaml'),
    )
    expect(arquivos.length).toBeGreaterThan(4)
    for (const arquivo of arquivos) {
      const { appId } = lerRoteiro(PASTA + arquivo).cabecalho
      expect([appId, appId]).toEqual([expo.ios.bundleIdentifier, expo.android.package])
    }
  })
})
