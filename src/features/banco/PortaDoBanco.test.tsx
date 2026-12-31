import { act } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'

import type { FalhaAoAbrir } from '@/data/banco/abertura'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { IDIOMAS } from '@/locales'
import { escolher } from '../../../tests/apoio/preferencias'
import { renderizar, textoDe, todos } from '../../../tests/apoio/renderizar'
import { PortaDoBanco, useBanco } from './PortaDoBanco'

const { abrirBanco } = vi.hoisted(() => ({ abrirBanco: vi.fn() }))
vi.mock('@/data/banco/banco', () => ({ abrirBanco }))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))

const Diario = () => `diário ${(useBanco() as unknown as { nome: string }).nome}`
const porta = () =>
  renderizar(
    <PreferenciasProvider>
      <PortaDoBanco>
        <Diario />
      </PortaDoBanco>
    </PreferenciasProvider>,
  )
const falhar = (falha: FalhaAoAbrir) => ({ tipo: 'falha', falha })

beforeEach(() => {
  abrirBanco.mockReset()
  escolher()
})

it('mostra o app só depois de o banco abrir', async () => {
  let terminar = (_: unknown) => {}
  abrirBanco.mockReturnValue(new Promise((seguir) => (terminar = seguir)))
  const tela = await porta()
  expect(textoDe(tela)).toBe('')
  await act(async () => terminar({ tipo: 'aberto', banco: { nome: 'da Lia' } }))
  expect(textoDe(tela)).toBe('diário da Lia')
})

it('se não abrir, explica no lugar do app e tenta de novo quando o adulto pede', async () => {
  abrirBanco.mockResolvedValueOnce(falhar('cofre-indisponivel'))
  const tela = await porta()
  expect(textoDe(tela)).toContain(IDIOMAS['pt-BR'].banco.falhas['cofre-indisponivel'].titulo)
  expect(textoDe(tela)).not.toContain('diário da Lia')

  abrirBanco.mockResolvedValueOnce({ tipo: 'aberto', banco: { nome: 'da Lia' } })
  const [botao] = todos(tela, 'Pressable')
  await act(async () => (botao!.props.onPress as () => void)())
  expect(textoDe(tela)).toBe('diário da Lia')
})

it('um erro que ninguém previu também tem explicação', async () => {
  abrirBanco.mockRejectedValue(new Error('imprevisto'))
  expect(textoDe(await porta())).toContain(IDIOMAS['pt-BR'].banco.falhas['banco-ilegivel'].titulo)
})

it('fala o idioma escolhido, mesmo com o banco fechado', async () => {
  escolher({ idioma: 'en-CA' })
  abrirBanco.mockResolvedValue(falhar('sem-cifra'))
  expect(textoDe(await porta())).toContain(IDIOMAS['en-CA'].banco.falhas['sem-cifra'].titulo)
})
