import { act, useEffect } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'
import { disco, escolher } from '../../../tests/apoio/preferencias'
import { Appearance, sistema } from '../../../tests/apoio/react-native'
import { renderizar, textoDe } from '../../../tests/apoio/renderizar'
import { PreferenciasProvider, usePreferencias } from './PreferenciasProvider'

vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))

beforeEach(() => {
  escolher()
  sistema.reduzirMovimento = false
})
afterEach(() => Appearance.setColorScheme('auto'))

let mudar: ReturnType<typeof usePreferencias>['mudarPreferencias']
function Tela() {
  const { preferencias, mudarPreferencias } = usePreferencias()
  const reduzir = useReduzirMovimento()
  useEffect(() => {
    mudar = mudarPreferencias
  })
  return `${preferencias.tema}, ${reduzir ? 'parado' : 'com movimento'}`
}
const abrir = () =>
  renderizar(
    <PreferenciasProvider>
      <Tela />
    </PreferenciasProvider>,
  )

it('abre com o tema e o movimento que estavam guardados', async () => {
  escolher({ tema: 'escuro', movimento: 'reduzido' })
  expect(textoDe(await abrir())).toBe('escuro, parado')
  expect(sistema.modoFixado).toBe('dark')
})

it('a mudança vale na hora e fica guardada, sem mexer no resto', async () => {
  const tela = await abrir()
  expect(textoDe(tela)).toBe('sistema, com movimento')
  await act(async () => expect(mudar({ tema: 'claro' })).toBe(true))
  expect(sistema.modoFixado).toBe('light')
  await act(async () => mudar({ movimento: 'reduzido' }))
  expect(textoDe(tela)).toBe('claro, parado')
  expect(disco.guardadas).toMatchObject({
    idioma: 'pt-BR',
    tema: 'claro',
    movimento: 'reduzido',
  })
})

it('duas mudanças no mesmo toque valem as duas', async () => {
  const tela = await abrir()
  await act(async () => {
    mudar({ tema: 'escuro' })
    mudar({ movimento: 'reduzido' })
  })
  expect(textoDe(tela)).toBe('escuro, parado')
  expect(disco.guardadas).toMatchObject({ tema: 'escuro', movimento: 'reduzido' })
})

it('sem espaço para guardar, vale agora e quem chamou fica sabendo', async () => {
  const tela = await abrir()
  disco.cheio = true
  await act(async () => expect(mudar({ tema: 'escuro' })).toBe(false))
  expect(textoDe(tela)).toBe('escuro, com movimento')
})
