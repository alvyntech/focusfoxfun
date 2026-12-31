import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { dependenciasProibidas, ehProibida } from '../scripts/dependencias-proibidas.mjs'

const script = fileURLToPath(new URL('../scripts/dependencias-proibidas.mjs', import.meta.url))

function rodar(packages: Record<string, object>) {
  const pasta = mkdtempSync(join(tmpdir(), 'dependencias-'))
  try {
    const lock = join(pasta, 'package-lock.json')
    writeFileSync(lock, JSON.stringify({ lockfileVersion: 3, packages }))
    return spawnSync(process.execPath, [script, lock], { encoding: 'utf8' })
  } finally {
    rmSync(pasta, { recursive: true })
  }
}

it.each([
  '@react-native-firebase/app',
  'firebase',
  '@sentry/react-native',
  '@amplitude/analytics-react-native',
  '@segment/analytics-react-native',
  'mixpanel-react-native',
  'posthog-react-native',
  'react-native-google-mobile-ads',
  'expo-ads-admob',
  'react-native-appsflyer',
])('barra %s', (nome) => {
  expect(ehProibida(nome)).toBe(true)
})

it.each(['expo-notifications', 'expo-sqlite', 'react-native-svg', 'segment', '@sentryx/a'])(
  'deixa passar %s',
  (nome) => {
    expect(ehProibida(nome)).toBe(false)
  },
)

it('acha a que entra por meio de outra', () => {
  const packages = {
    '': { name: 'focusfoxfun' },
    'node_modules/inocente': {},
    'node_modules/inocente/node_modules/@sentry/core': {},
  }
  expect(dependenciasProibidas({ packages })).toEqual([
    '@sentry/core (node_modules/inocente/node_modules/@sentry/core)',
  ])
})

it('acha a que foi instalada com outro nome', () => {
  expect(
    dependenciasProibidas({ packages: { 'node_modules/erros': { name: '@sentry/browser' } } }),
  ).toEqual(['@sentry/browser (node_modules/erros)'])
})

it('não aceita um lock que não sabe ler', () => {
  expect(() => dependenciasProibidas({})).toThrow('packages')
})

it('o comando falha com uma proibida e passa sem nenhuma', () => {
  const falha = rodar({ 'node_modules/posthog-react-native': {} })
  expect(falha.status).toBe(1)
  expect(falha.stderr).toContain('posthog-react-native')
  expect(rodar({ 'node_modules/expo': {} }).status).toBe(0)
})
