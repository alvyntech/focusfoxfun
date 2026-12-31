import { expect, it } from 'vitest'

import { microaulaDoDia } from './microaula-do-dia'

const IDS = ['a', 'b', 'c']
const doDia = (lidas: string[], hoje = '2026-03-10') => microaulaDoDia(IDS, new Set(lidas), hoje)

it('mostra a primeira que não foi lida antes de hoje', () => {
  expect(doDia([])).toBe('a')
  expect(doDia(['a'])).toBe('b')
  expect(doDia(['b'])).toBe('a')
  expect(doDia(['a', 'b'])).toBe('c')
})

it('com todas lidas, muda a cada dia e passa por todas', () => {
  const dias = ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']
  const vistas = dias.map((dia) => doDia(IDS, dia))
  expect(new Set(vistas.slice(0, 3))).toEqual(new Set(IDS))
  expect(vistas[3]).toBe(vistas[0])
})

it('uma lida que saiu do catálogo não atrapalha, e um catálogo vazio não quebra', () => {
  expect(doDia(['saiu'])).toBe('a')
  expect(microaulaDoDia([], new Set(), '2026-03-10')).toBeUndefined()
})
