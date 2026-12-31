import type { Textos } from '..'

export const documento: Textos['documento'] = {
  titulo: 'Appointment summary',
  perguntas: 'Family questions',
  semPerguntas: 'No questions added.',
  contagens: 'Entries by topic',
  contagem: (tema, quantos) => `${tema}: ${quantos}`,
  registros: 'Dated entries',
  semRegistros: 'No entries in this period.',
  outrosItens: (quantos) =>
    quantos === 1 ? '+ 1 more item in the full text.' : `+ ${quantos} more items in the full text.`,
  selecao: 'This page shows a selection. The family has the full text.',
  origem: 'Family notes. No clinical assessment.',
  arquivo: 'appointment-summary',
}
