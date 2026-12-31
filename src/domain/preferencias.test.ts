import { expect, it } from 'vitest'

import { PREFERENCIAS_PADRAO, preferenciasDe } from './preferencias'

it('lê de volta o que foi guardado', () => {
  const escolhidas = { idioma: 'en-CA', tema: 'escuro', movimento: 'reduzido', textoMaior: true }
  expect(preferenciasDe(JSON.parse(JSON.stringify(escolhidas)))).toEqual(escolhidas)
})

it.each([null, undefined, 'texto', 3, [], { idioma: 'xx', tema: 1, movimento: 'mais' }])(
  'com %j, fica no padrão',
  (guardado) => {
    expect(preferenciasDe(guardado)).toEqual(PREFERENCIAS_PADRAO)
  },
)

it('um campo estragado não leva os outros', () => {
  expect(preferenciasDe({ idioma: 'pt-BR', tema: 'roxo' })).toEqual({
    ...PREFERENCIAS_PADRAO,
    idioma: 'pt-BR',
  })
})
