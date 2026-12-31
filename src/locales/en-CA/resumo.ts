import type { Textos } from '..'

export const resumo: Textos['resumo'] = {
  titulo: 'Summary',
  emBreve:
    'This is where you will build a one-page summary of the last 14 days and your family’s questions for the appointment. It is still being built.',
  periodo: 'Last 14 days',
  perguntas: {
    titulo: 'Family questions',
    ajuda: 'They stay here until you delete them.',
    nova: 'New question',
    exemplo: 'What would you like to ask your paediatrician?',
    adicionar: 'Add',
    apagar: 'Delete question',
    apagada: 'Question deleted.',
  },
  idioma: 'Summary language',
  idiomaDoQueFoiEscrito: 'Questions and notes stay in the language they were written in.',
  soOQueRegistrou: 'Counts reflect only what the family recorded.',
  previa: 'Preview',
  ampliar: 'Enlarge',
  soUmaSelecao: 'This page shows a selection. The full text includes all items.',
}
