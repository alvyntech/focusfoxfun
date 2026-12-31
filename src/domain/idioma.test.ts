import { expect, it } from 'vitest'

import { idiomaDoApp, idiomaDoDocumento } from './idioma'

it.each([
  [['pt-BR'], 'pt-BR'],
  [['pt-PT', 'en-GB'], 'pt-BR'],
  [['en-US'], 'en-CA'],
  [['PT_br'], 'pt-BR'],
  // O francês ainda não está no app: vale o próximo da lista do aparelho.
  [['fr-CA', 'pt-BR'], 'pt-BR'],
  [['fr-CA'], 'en-CA'],
  // Papiamento e pastó começam parecido com português, mas não são.
  [['pap-AW'], 'en-CA'],
  [['ps-AF', 'es'], 'en-CA'],
  [[], 'en-CA'],
] as const)('sem escolha, um aparelho em %j abre em %s', (doAparelho, idioma) => {
  expect(idiomaDoApp(null, doAparelho)).toBe(idioma)
})

it('a escolha do adulto vale mais que o aparelho', () => {
  expect(idiomaDoApp('en-CA', ['pt-BR'])).toBe('en-CA')
})

it('um idioma guardado que não foi liberado segue o aparelho', () => {
  expect(idiomaDoApp('fr-CA', ['pt-BR'])).toBe('pt-BR')
})

it('o resumo segue o app até o adulto escolher outro idioma para ele', () => {
  expect(idiomaDoDocumento({ idiomaDoDocumento: null }, 'pt-BR')).toBe('pt-BR')
  expect(idiomaDoDocumento({ idiomaDoDocumento: 'en-CA' }, 'pt-BR')).toBe('en-CA')
  expect(idiomaDoDocumento({ idiomaDoDocumento: 'fr-CA' }, 'pt-BR')).toBe('pt-BR')
})
