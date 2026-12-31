import { createElement, type ReactNode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { CORES } from '@/design-system/tokens'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { temporarios } from './apoio/expo-file-system'
import { escolher } from './apoio/preferencias'
import { Appearance, sistema } from './apoio/react-native'
import { renderizar, textoDe, todos } from './apoio/renderizar'

const { abrirBanco, pintarJanela } = vi.hoisted(() => ({
  abrirBanco: vi.fn(),
  pintarJanela: vi.fn(async () => undefined),
}))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({ abrirBanco }))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: pintarJanela }))
vi.mock('expo-router', () => ({
  DefaultTheme: { colors: {} },
  Stack: (props: object) => createElement('Stack', props),
  ThemeProvider: ({ value, children }: { value: object; children: ReactNode }) =>
    createElement('Tema', { value }, children),
}))

beforeEach(() => {
  escolher()
  sistema.reduzirMovimento = false
  // O bastante para a porta do perfil achar um. As boas-vindas têm o próprio teste.
  const banco = { getFirstAsync: async () => ({ apelido: null, faixa: '2_a_3' }) }
  abrirBanco.mockResolvedValue({ tipo: 'aberto', banco })
})
afterEach(() => Appearance.setColorScheme('auto'))

it.each([
  ['o aparelho e o app deixam', false, 'sistema', undefined],
  ['o aparelho pede menos', true, 'sistema', 'none'],
  ['só o app pede menos', false, 'reduzido', 'none'],
] as const)('animação entre telas quando %s', async (_caso, reduzir, movimento, animation) => {
  sistema.reduzirMovimento = reduzir
  escolher({ movimento })
  const app = await renderizar(<Layout />)
  expect(todos(app, 'Stack')[0]?.props.screenOptions).toMatchObject({ animation })
})

it.each(['claro', 'escuro'] as const)('no tema %s, nada fica branco atrás', async (tema) => {
  escolher({ tema })
  const app = await renderizar(<Layout />)
  const { fundo } = CORES[tema]
  expect(todos(app, 'Tema')[0]?.props.value).toMatchObject({ colors: { background: fundo } })
  expect(pintarJanela).toHaveBeenLastCalledWith(fundo)
})

it('com o banco fechado, nenhuma rota abre, nem por link', async () => {
  abrirBanco.mockResolvedValue({ tipo: 'falha', falha: 'sem-cifra' })
  const app = await renderizar(<Layout />)
  expect(todos(app, 'Stack')).toEqual([])
  expect(textoDe(app)).toContain(IDIOMAS['pt-BR'].banco.falhas['sem-cifra'].titulo)
})

it('ao abrir, tira o arquivo legível que uma exportação tenha deixado', async () => {
  temporarios.set('file:///cache/exportacao/a.json', '{}')
  await renderizar(<Layout />)
  expect(temporarios.size).toBe(0)
})
