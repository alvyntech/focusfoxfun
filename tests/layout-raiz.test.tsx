import { act, createElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { FalhaAoAbrir } from '@/data/banco/abertura'
import { CORES } from '@/design-system/tokens'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { temporarios } from './apoio/expo-file-system'
import { escolher } from './apoio/preferencias'
import { Appearance, chegarPorLink, sistema } from './apoio/react-native'
import { achar, desmontarTudo, renderizar, textoDe, tocar, todos } from './apoio/renderizar'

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
afterEach(async () => {
  await desmontarTudo()
  Appearance.setColorScheme('auto')
  Object.assign(sistema, { linkInicial: null, linksAbertos: [] })
})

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

describe('os contatos de ajuda com o banco fechado', () => {
  const { seguranca, banco, comum } = IDIOMAS['pt-BR']
  const FALHAS = Object.keys(banco.falhas) as FalhaAoAbrir[]
  const falhar = (falha: FalhaAoAbrir) => abrirBanco.mockResolvedValue({ tipo: 'falha', falha })
  const abertos = (app: Parameters<typeof textoDe>[0]) =>
    textoDe(app).includes(seguranca.quando.titulo)

  it.each(FALHAS)('%s: abrem por um toque, sem região presumida, e ligam', async (falha) => {
    falhar(falha)
    const app = await renderizar(<Layout />)
    expect(abertos(app)).toBe(false)
    await tocar(app, 'Pressable', seguranca.regiao.pergunta)
    expect(textoDe(app)).toContain(seguranca.regiao.semDiario)
    expect(textoDe(app)).not.toContain('911')

    await tocar(app, 'Pressable', seguranca.regiao.opcoes.ontario)
    await tocar(app, 'Pressable', seguranca.ligar('911'))
    expect(sistema.linksAbertos).toEqual(['tel:911'])
    await tocar(app, 'Pressable', seguranca.regiao.opcoes.outro_lugar)
    expect(textoDe(app)).toContain(seguranca.emOutroLugar.descricao)
    expect(textoDe(app)).not.toContain('911')
  })

  it.each([
    'focusfoxfun://seguranca',
    'focusfoxfun:///seguranca',
    'focusfoxfun://seguranca/?de=atalho',
  ])('abrem por %s, e não voltam depois de fechados', async (link) => {
    sistema.linkInicial = link
    falhar('chave-ausente')
    const app = await renderizar(<Layout />)
    expect(abertos(app)).toBe(true)
    await tocar(app, 'Pressable', comum.fechar)
    expect(abertos(app)).toBe(false)

    // Outra falha refaz a tela, e o sistema ainda responde com o mesmo link.
    falhar('banco-ilegivel')
    await tocar(app, 'Pressable', banco.tentarDeNovo)
    expect(textoDe(app)).toContain(banco.falhas['banco-ilegivel'].titulo)
    expect(abertos(app)).toBe(false)
  })

  it('abrem por um link que chega com o app já na tela da falha', async () => {
    falhar('sem-cifra')
    const app = await renderizar(<Layout />)
    await act(async () => chegarPorLink('focusfoxfun://diario'))
    await act(async () => chegarPorLink('focusfoxfun://seguranca-falsa'))
    expect(abertos(app)).toBe(false)
    await act(async () => chegarPorLink('focusfoxfun://seguranca'))
    expect(abertos(app)).toBe(true)
  })

  it('se só o perfil não puder ser lido, já trazem a região guardada', async () => {
    const banco = {
      getFirstAsync: async (sql: string) => {
        if (sql.includes('FROM perfil')) throw new Error('disco')
        return { regiao: 'ontario', idiomaDoDocumento: null, som: 0 }
      },
    }
    abrirBanco.mockResolvedValue({ tipo: 'aberto', banco })
    const app = await renderizar(<Layout />)
    await tocar(app, 'Pressable', seguranca.regiao.pergunta)
    expect(achar(app, 'Pressable', seguranca.ligar('911'))).toBeDefined()
  })
})

it('ao abrir, tira o arquivo legível que uma exportação tenha deixado', async () => {
  temporarios.set('file:///cache/exportacao/a.json', '{}')
  await renderizar(<Layout />)
  expect(temporarios.size).toBe(0)
})
