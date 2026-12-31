import { expect, it } from 'vitest'

import { DadosInvalidos } from './dados-invalidos'
import {
  DETALHES,
  detalhesPorExtenso,
  prepararRegistro,
  TAMANHO_DA_OBSERVACAO,
  TEMAS_DO_DIARIO,
  type DadosDoRegistro,
} from './registro'

const almoco: DadosDoRegistro = {
  tema: 'alimentacao',
  dia: '2026-03-10',
  hora: '12:30',
  detalhes: { refeicao: 'almoco', como: 'tocou' },
  observacao: ' Experimentou manga. ',
}

it.each(TEMAS_DO_DIARIO)('%s só precisa do dia e da hora', (tema) => {
  const minimo = { tema, dia: '2026-03-10', hora: '08:00', detalhes: {}, observacao: null }
  expect(prepararRegistro(minimo)).toEqual(minimo)
})

it('tira os espaços das pontas, e só com espaços não há observação', () => {
  expect(prepararRegistro(almoco).observacao).toBe('Experimentou manga.')
  expect(prepararRegistro({ ...almoco, observacao: '  ' }).observacao).toBeNull()
})

it.each([
  ['tema', { tema: 'humor' as 'sono' }],
  ['dia', { dia: '10/03/2026' }],
  ['hora', { hora: '25:00' }],
  ['detalhes', { detalhes: { refeicao: 'ceia' } }],
  ['detalhes', { detalhes: { onde: 'vaso' } }],
  ['detalhes', { detalhes: { constructor: 'name' } }],
  ['observacao', { observacao: 'a'.repeat(TAMANHO_DA_OBSERVACAO + 1) }],
])('recusa %s fora do previsto, sem repetir o que foi escrito', (campo, mudanca) => {
  expect(() => prepararRegistro({ ...almoco, ...mudanca })).toThrow(new DadosInvalidos(campo))
})

it('todo tema tem detalhes, e nenhum é uma nota ou escala', () => {
  const opcoes = Object.values(DETALHES).flatMap((grupos) => Object.values(grupos).flat())
  expect(Object.keys(DETALHES)).toEqual([...TEMAS_DO_DIARIO])
  expect(opcoes.filter((opcao) => /^\d+$|bem|mal|leve|grave|forte|fraco/.test(opcao))).toEqual([])
})

it('escreve os detalhes na ordem dos grupos, e não na dos toques', () => {
  const vazio = { sono: {}, banheiro: {}, momento_dificil: {}, momento_bom: {} }
  const nomes = {
    ...vazio,
    alimentacao: { refeicao: { almoco: 'Lunch' }, como: { tocou: 'Touched' } },
  }
  const detalhes = { como: 'tocou', refeicao: 'almoco' }
  expect(detalhesPorExtenso({ tema: 'alimentacao', detalhes }, nomes)).toEqual(['Lunch', 'Touched'])
  expect(detalhesPorExtenso({ tema: 'sono', detalhes: {} }, nomes)).toEqual([])
})
