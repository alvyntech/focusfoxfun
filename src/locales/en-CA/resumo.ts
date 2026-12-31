import type { Textos } from '..'

export const resumo: Textos['resumo'] = {
  titulo: 'Summary',
  periodo: 'Last 14 days',
  conteudo: 'What goes in the summary',
  perguntas: {
    titulo: 'Family questions',
    ajuda: 'They stay here until you delete them.',
    nova: 'New question',
    exemplo: 'What would you like to ask your paediatrician?',
    adicionar: 'Add',
    editar: 'Edit question',
    apagar: 'Delete question',
    confirmar: 'Delete this question?',
    apagada: 'Question deleted.',
    vazio: 'No questions yet.',
  },
  idioma: 'Summary language',
  idiomaNaoTrocou: 'We couldn’t change the summary language right now. Try again.',
  idiomaDoQueFoiEscrito: 'Questions and notes stay in the language they were written in.',
  soOQueRegistrou: 'Counts reflect only what the family recorded.',
  previa: 'Preview',
  ampliar: 'Enlarge',
  soUmaSelecao: 'This page shows a selection. The full text includes all items.',
}
