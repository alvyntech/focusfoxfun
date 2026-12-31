import { expect, it } from 'vitest'

import { nomeDaExportacao } from './exportacao'

it('o nome do arquivo traz só o app, o dia e a hora, sem caracteres que um sistema recuse', () => {
  expect(nomeDaExportacao('2026-03-10', '09:05')).toBe('focusfoxfun-2026-03-10-0905.json')
})
