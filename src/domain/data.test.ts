import { describe, expect, it } from 'vitest'

import {
  aindaNaoChegou,
  conferirData,
  conferirHora,
  dataDe,
  horaDe,
  instanteDe,
  somarDias,
} from './data'

it.each(['2026-03-02', '2024-02-29', '2026-12-31'])('aceita %s', (data) => {
  expect(conferirData(data)).toBe(data)
})

it.each(['', '02/03/2026', '2026-3-2', '2026-02-29', '2026-13-01', '2026-03-02T10:00:00Z'])(
  'recusa %j',
  (data) => {
    expect(() => conferirData(data)).toThrow('Dados inválidos: dia')
  },
)

it.each(['00:00', '09:05', '23:59'])('aceita a hora %s', (hora) => {
  expect(conferirHora(hora)).toBe(hora)
})

it.each(['', '9:05', '24:00', '12:60', '12:30:00'])('recusa a hora %j', (hora) => {
  expect(() => conferirHora(hora)).toThrow('Dados inválidos: hora')
})

it('o dia e a hora são os do aparelho, mesmo perto da meia-noite', () => {
  expect(dataDe(new Date(2026, 11, 25, 0, 5))).toBe('2026-12-25')
  expect(dataDe(new Date(2026, 11, 25, 23, 55))).toBe('2026-12-25')
  expect(horaDe(new Date(2026, 11, 25, 0, 5))).toBe('00:05')
})

it('uma data vai ao calendário do aparelho e volta igual', () => {
  expect(dataDe(instanteDe('2026-03-02'))).toBe('2026-03-02')
  expect(() => instanteDe('2026-02-30')).toThrow('Dados inválidos: dia')
})

it.each([
  ['2026-12-28', 7, '2027-01-04'],
  ['2026-03-14', -13, '2026-03-01'],
  // A semana em que o horário de verão começa em Ontário.
  ['2026-03-07', 2, '2026-03-09'],
])('%s com %i dias é %s', (data, dias, esperada) => {
  expect(somarDias(data, dias)).toBe(esperada)
})

describe('um momento que ainda não chegou', () => {
  const agora = new Date(2026, 2, 10, 14, 5)
  it.each([
    ['2026-03-10', '14:05', false],
    ['2026-03-10', '14:06', true],
    ['2026-03-11', '00:00', true],
    ['2026-03-09', '23:59', false],
    ['2025-12-31', '23:59', false],
  ])('%s às %s: %s', (dia, hora, esperado) => {
    expect(aindaNaoChegou(dia, hora, agora)).toBe(esperado)
  })
})
