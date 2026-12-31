import { describe, expect, it, vi } from 'vitest'

import { somarDias } from './data'
import { formatarData, formatarHora } from './formatar-data'
import { IDIOMAS } from './preferencias'

it.each([
  ['pt-BR', '2 de mar.', '2 de mar. de 2026', 'segunda-feira, 2 de março'],
  ['en-CA', 'Mar 2', 'Mar 2, 2026', 'Monday, March 2'],
  ['fr-CA', '2 mars', '2 mars 2026', 'lundi 2 mars'],
] as const)('a data em %s', (idioma, curta, media, comSemana) => {
  expect(formatarData('2026-03-02', idioma, 'curta')).toBe(curta)
  expect(formatarData('2026-03-02', idioma)).toBe(media)
  expect(formatarData('2026-03-02', idioma, 'comDiaDaSemana')).toBe(comSemana)
})

it('o primeiro dia do mês é ordinal em português e em francês', () => {
  expect(formatarData('2026-08-01', 'pt-BR')).toBe('1º de ago. de 2026')
  expect(formatarData('2026-08-01', 'en-CA')).toBe('Aug 1, 2026')
  expect(formatarData('2026-08-01', 'fr-CA')).toBe('1er août 2026')
})

it.each([
  ['00:05', '00:05', '12:05 a.m.', '0 h 05'],
  ['09:30', '09:30', '9:30 a.m.', '9 h 30'],
  ['12:00', '12:00', '12:00 p.m.', '12 h 00'],
  ['23:59', '23:59', '11:59 p.m.', '23 h 59'],
])('a hora %s', (hora, ...esperadas) => {
  const comEspacoComum = IDIOMAS.map((idioma) =>
    formatarHora(hora, idioma).replaceAll('\u00a0', ' '),
  )
  expect(comEspacoComum).toEqual(esperadas)
})

it('recusa o que não é data nem hora', () => {
  expect(() => formatarData('2026-02-30', 'pt-BR')).toThrow('Dados inválidos: dia')
  expect(() => formatarHora('24:00', 'en-CA')).toThrow('Dados inválidos: hora')
})

// O Node traz o ICU inteiro: serve para conferir as tabelas, que o aparelho usa sem ele.
describe.each(IDIOMAS)('os nomes em %s', (idioma) => {
  const nome = (data: string, opcoes: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(idioma, { ...opcoes, timeZone: 'UTC' }).format(new Date(data))

  it('dos doze meses', () => {
    for (let mes = 1; mes <= 12; mes++) {
      const data = `2026-${String(mes).padStart(2, '0')}-15`
      expect(formatarData(data, idioma, 'comDiaDaSemana')).toContain(nome(data, { month: 'long' }))
    }
  })

  it('dos sete dias da semana', () => {
    for (let i = 0; i < 7; i++) {
      const data = somarDias('2026-03-02', i)
      expect(formatarData(data, idioma, 'comDiaDaSemana')).toContain(
        nome(data, { weekday: 'long' }),
      )
    }
  })
})

it('funciona sem o Intl', () => {
  vi.stubGlobal('Intl', undefined)
  try {
    expect(formatarData('2026-12-31', 'pt-BR')).toBe('31 de dez. de 2026')
  } finally {
    vi.unstubAllGlobals()
  }
})
