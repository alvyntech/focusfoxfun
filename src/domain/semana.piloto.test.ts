import { expect, it } from 'vitest'

import { avisosDoPiloto, instanteDoAviso, linkDoEmail, semanaAte } from './semana.piloto'

it('são quatro avisos, e as semanas deles cobrem 28 dias sem buraco nem repetição', () => {
  const fins = avisosDoPiloto('2027-02-20')
  expect(fins).toEqual(['2027-02-26', '2027-03-05', '2027-03-12', '2027-03-19'])
  const semanas = fins.map((fim) => semanaAte(fim, '2027-12-31'))
  expect(semanas.map(({ de }) => de)).toEqual([
    ...['2027-02-20', '2027-02-27', '2027-03-06', '2027-03-13'],
  ])
})

// O relógio de Ontário adianta em 14/03/2027.
it('o aviso toca às 19 h do relógio do aparelho', () => {
  for (const fim of avisosDoPiloto('2027-03-06')) {
    const instante = instanteDoAviso(fim)
    expect([instante.getHours(), instante.getMinutes()]).toEqual([19, 0])
  }
})

it.each([undefined, '', 'ontem', '2027-02-30', '2027-03-11'])(
  'sem um dia que valha (%s), a semana é a que termina hoje',
  (fim) => expect(semanaAte(fim, '2027-03-10')).toEqual({ de: '2027-03-04', ate: '2027-03-10' }),
)

it('o texto chega inteiro ao programa de e-mail', () => {
  const corpo = 'Semana: 1º a 7\nDias & sessões: 3?\n'
  const link = linkDoEmail('piloto@ficticio.test', 'FocusFoxFun: como foi?', corpo)
  const lido = new URL(link)
  expect(lido.pathname).toBe('piloto@ficticio.test')
  expect([...lido.searchParams.keys()]).toEqual(['subject', 'body'])
  expect(lido.searchParams.get('subject')).toBe('FocusFoxFun: como foi?')
  expect(lido.searchParams.get('body')).toBe(corpo.replaceAll('\n', '\r\n'))
})
