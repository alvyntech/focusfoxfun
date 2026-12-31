import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { dataDe, somarDias } from './data'
import type { Registro, TemaDoDiario } from './registro'
import { montarResumo, periodoDoResumo, SECOES_DO_RESUMO, type TextosDoResumo } from './resumo'

const TEXTOS: TextosDoResumo = {
  documento: {
    titulo: 'Appointment summary',
    perguntas: 'Questions',
    semPerguntas: 'No questions.',
    contagens: 'Counts',
    contagem: (tema, quantos) => `${tema}: ${quantos}`,
    registros: 'Entries',
    semRegistros: 'No entries.',
    origem: 'Family notes.',
    outrosItens: (quantos) => `+ ${quantos}`,
    selecao: 'A selection.',
  },
  registro: {
    temas: {
      sono: 'Sleep',
      alimentacao: 'Eating',
      banheiro: 'Toileting',
      momento_dificil: 'Tough moment',
      momento_bom: 'Good moment',
    },
    detalhes: {
      sono: { como: { acordou: 'Woke up' } },
      alimentacao: { refeicao: { almoco: 'Lunch' }, como: { provou: 'Tasted' } },
      banheiro: {},
      momento_dificil: {},
      momento_bom: {},
    },
  },
  perfil: {
    faixas: { abaixo_de_2: 'Under 2', '2_a_3': '2 to 3 years', '4_a_5': '4 to 5 years' },
  },
}
const PERFIL = { apelido: 'Lia', faixa: '2_a_3' } as const

const registro = (dia: string, outros: Partial<Registro> = {}): Registro => ({
  id: dia,
  tema: 'sono',
  dia,
  hora: '08:00',
  detalhes: {},
  observacao: null,
  ...outros,
})
const montar = (registros: Registro[], hoje: string, perguntas: string[] = []) =>
  montarResumo(
    {
      perfil: PERFIL,
      registros,
      perguntas: perguntas.map((texto, i) => ({ id: `p${i}`, texto })),
    },
    hoje,
    'en-CA',
    TEXTOS,
  )
const secao = (resumo: ReturnType<typeof montar>, id: (typeof SECOES_DO_RESUMO)[number]) =>
  resumo.secoes.find((achada) => achada.id === id)!
const idsDe = (resumo: ReturnType<typeof montar>) =>
  secao(resumo, 'registros').itens.map(({ id }) => id)

describe('hoje e os 13 dias anteriores, em Toronto', () => {
  const fusoDeAntes = process.env.TZ
  beforeEach(() => {
    process.env.TZ = 'America/Toronto'
  })
  afterEach(() => {
    if (fusoDeAntes === undefined) delete process.env.TZ
    else process.env.TZ = fusoDeAntes
  })

  it.each([
    ['em um dia comum', [2026, 5, 20, 12, 0], '2026-06-07'],
    // O relógio adianta em 8 de março de 2026: o período tem uma hora a menos.
    ['com o começo do horário de verão no meio', [2026, 2, 14, 12, 0], '2026-03-01'],
    [
      'no dia em que o horário de verão começa, perto da meia-noite',
      [2026, 2, 8, 23, 59],
      '2026-02-23',
    ],
    ['com o começo do horário de verão no primeiro dia', [2026, 2, 21, 0, 1], '2026-03-08'],
    // O relógio atrasa em 1º de novembro de 2026: o período tem uma hora a mais.
    ['com o fim do horário de verão no meio', [2026, 10, 7, 0, 1], '2026-10-25'],
    [
      'no dia em que o horário de verão acaba, perto da meia-noite',
      [2026, 10, 1, 23, 59],
      '2026-10-19',
    ],
    ['na virada do ano', [2027, 0, 5, 23, 30], '2026-12-23'],
    ['no último minuto do ano', [2026, 11, 31, 23, 59], '2026-12-18'],
    ['com 29 de fevereiro no meio', [2028, 2, 5, 9, 0], '2028-02-21'],
  ] as const)('%s', (_caso, [ano, mes, dia, hora, minuto], primeiro) => {
    const agora = new Date(ano, mes, dia, hora, minuto)
    // Sem o fuso, os casos do horário de verão não provariam nada.
    expect(agora.getTimezoneOffset()).toBeGreaterThanOrEqual(240)
    const hoje = dataDe(agora)
    expect(periodoDoResumo(hoje)).toEqual({ de: primeiro, ate: hoje })

    const de = (dias: number) => somarDias(hoje, -dias)
    const todos = [-1, 0, 1, 13, 14, 15].map((dias) => registro(de(dias)))
    const resumo = montar(todos, hoje)
    // O de 13 dias entra. O de 14 dias e o de amanhã, não.
    expect(idsDe(resumo)).toEqual([de(0), de(1), de(13)])
    expect(secao(resumo, 'contagens').itens[0]!.texto).toBe('Sleep: 3')
  })

  it('o relógio andou uma hora a menos ou a mais nesses períodos', () => {
    const horas = (de: Date, ate: Date) => (ate.getTime() - de.getTime()) / 3_600_000
    expect(horas(new Date(2026, 2, 1), new Date(2026, 2, 15))).toBe(14 * 24 - 1)
    expect(horas(new Date(2026, 9, 25), new Date(2026, 10, 8))).toBe(14 * 24 + 1)
  })
})

const HOJE = '2027-01-05'

it('traz o cabeçalho, com o ano nos dois lados do período', () => {
  const { titulo, subtitulo, origem, idioma } = montar([], HOJE)
  expect(titulo).toBe('Appointment summary')
  expect(subtitulo).toBe('Lia · 2 to 3 years · Dec 23, 2026 – Jan 5, 2027')
  expect([origem, idioma]).toEqual(['Family notes.', 'en-CA'])
})

it('sem apelido, o cabeçalho não deixa um espaço vazio', () => {
  const dados = { perfil: { ...PERFIL, apelido: null }, registros: [], perguntas: [] }
  expect(montarResumo(dados, HOJE, 'en-CA', TEXTOS).subtitulo).toMatch(/^2 to 3 years · Dec/)
})

it('põe as perguntas primeiro, na ordem da família e como ela escreveu', () => {
  const perguntas = ['O que fazemos enquanto esperamos?', 'هل يمكننا البدء الآن؟', '先看谁？\n👨‍👩‍👧']
  const resumo = montar([], HOJE, perguntas)
  expect(resumo.secoes.map(({ id }) => id)).toEqual(['perguntas', 'contagens', 'registros'])
  expect(secao(resumo, 'perguntas').itens.map(({ texto }) => texto)).toEqual(perguntas)
})

it('conta os cinco temas, sem total, média nem comparação', () => {
  const temas: TemaDoDiario[] = ['sono', 'sono', 'momento_bom']
  const resumo = montar(
    temas.map((tema, i) => registro(HOJE, { id: `${i}`, tema })),
    HOJE,
  )
  expect(secao(resumo, 'contagens').itens.map(({ texto }) => texto)).toEqual([
    'Sleep: 2',
    'Eating: 0',
    'Toileting: 0',
    'Tough moment: 0',
    'Good moment: 1',
  ])
})

it('escreve cada registro no idioma do documento e a observação no original', () => {
  const [item] = secao(
    montar(
      [
        registro('2026-12-31', {
          tema: 'alimentacao',
          hora: '12:30',
          detalhes: { como: 'provou', refeicao: 'almoco' },
          observacao: 'Provou açaí com a avó.',
        }),
      ],
      HOJE,
    ),
    'registros',
  ).itens
  expect(item!.texto).toBe(
    'Dec 31 · 12:30\u00a0p.m. · Eating · Lunch · Tasted · Provou açaí com a avó.',
  )
})

it('ordena do mais novo ao mais antigo, sem mudar a lista recebida', () => {
  const registros = [
    registro('2027-01-04', { id: 'a' }),
    registro('2027-01-05', { id: 'b', hora: '07:00' }),
    registro('2027-01-05', { id: 'c', hora: '19:00' }),
    registro('2027-01-05', { id: 'd', hora: '07:00' }),
  ]
  expect(idsDe(montar(registros, HOJE))).toEqual(['c', 'b', 'd', 'a'])
  expect(registros.map(({ id }) => id)).toEqual(['a', 'b', 'c', 'd'])
})
