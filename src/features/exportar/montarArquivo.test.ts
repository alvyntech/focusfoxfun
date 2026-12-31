import { describe, expect, it } from 'vitest'

import { listarBrincadeiras, listarMicroaulas } from '@/conteudo'
import { AJUSTES_PADRAO } from '@/domain/ajustes'
import { VERSAO_DA_EXPORTACAO, type DadosDaFamilia } from '@/domain/exportacao'
import { PREFERENCIAS_PADRAO } from '@/domain/preferencias'
import { IDIOMAS } from '@/locales'
import { frCA } from '@/locales/fr-CA'
import { montarArquivo } from './montarArquivo'

const VAZIO: DadosDaFamilia = {
  ...{ perfil: null, ajustes: AJUSTES_PADRAO, registros: [], perguntas: [], sessoes: [] },
  ...{ sessaoEmAndamento: null, leituras: [], ideiaDeHoje: null },
}
const AGORA = new Date(2026, 2, 10, 23, 5)
const montar = (dados: Partial<DadosDaFamilia> = {}, idioma: 'pt-BR' | 'en-CA' = 'pt-BR') =>
  JSON.parse(montarArquivo({ ...VAZIO, ...dados }, PREFERENCIAS_PADRAO, idioma, AGORA)) as Record<
    string,
    unknown
  >

it.each(['pt-BR', 'en-CA'] as const)('diz o formato, a versão e o aviso em %s', (idioma) => {
  const { campos } = IDIOMAS[idioma].exportar
  expect(montar({}, idioma)).toMatchObject({
    ...{ formato: 'focusfoxfun-exportacao', versao: VERSAO_DA_EXPORTACAO, idioma },
    aviso: campos.aviso,
    // O dia e a hora do aparelho, mesmo perto da meia-noite.
    [campos.geradoEm]: '2026-03-10 23:05',
    [campos.registros]: [],
  })
})

it('usa os nomes no idioma do app e não mexe no que a família escreveu', () => {
  const observacao = 'Disse “água” 👋\n"de novo"'
  const [brincadeira] = listarBrincadeiras('2_a_3', 'en-CA')
  const [microaula] = listarMicroaulas('abaixo_de_2', 'en-CA')
  const arquivo = montar(
    {
      perfil: { apelido: 'Lia', faixa: 'abaixo_de_2' },
      registros: [
        {
          ...{ tema: 'sono', dia: '2026-03-10', hora: '07:30', detalhes: { como: 'acordou' } },
          ...{ observacao, escritoNoDia: '2026-03-10', criadoEm: '2026-03-10T11:31:00.000Z' },
        },
      ],
      perguntas: ['Quem pode nos orientar?'],
      sessoes: [{ dia: '2026-03-01', comecouEm: 'x', brincadeiras: [brincadeira!.id] }],
      leituras: [{ microaula: microaula!.id, dia: '2026-03-02' }],
    },
    'en-CA',
  )
  expect(arquivo).toMatchObject({
    Profile: { Nickname: 'Lia', 'Age group': 'Under 2' },
    'Journal entries': [{ Topic: 'Sleep', Details: ['Woke up'], Note: observacao }],
    'Questions for the appointment': ['Quem pode nos orientar?'],
    // Abaixo de 2 anos, as sessões antigas só aparecem aqui.
    'Together sessions': [{ 'Activities done': [brincadeira!.titulo] }],
    'Mini lessons read': [{ 'Mini lesson': microaula!.titulo }],
  })
})

it('um detalhe que o app não conhece mais sai com o código', () => {
  const registro: DadosDaFamilia['registros'][number] = {
    tema: 'sono',
    dia: '2026-03-10',
    hora: '07:30',
    detalhes: { como: 'antigo', x: 'y' },
    observacao: null,
    escritoNoDia: '2026-03-10',
    criadoEm: 'x',
  }
  expect(montar({ registros: [registro] })['Registros do diário']).toMatchObject([
    { Detalhes: ['antigo', 'y'] },
  ])
})

// Dois campos com o mesmo nome no mesmo objeto, e um apagaria o outro sem aviso.
describe.each(Object.entries({ ...IDIOMAS, 'fr-CA': frCA }))('em %s', (_idioma, { exportar }) => {
  it('cada campo tem um nome só dele', () => {
    const nomes = Object.values(exportar.campos)
    expect(new Set([...nomes, 'formato', 'versao', 'idioma', 'aviso']).size).toBe(nomes.length + 4)
  })
})
