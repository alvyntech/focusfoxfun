import type { Textos } from '..'

export const resumo: Textos['resumo'] = {
  titulo: 'Summary',
  periodo: 'Last 14 days',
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
  reduzir: 'Shrink',
  dicaDaPagina: 'Swipe sideways to read the whole page.',
  cabeTudo: 'Everything fits on one page.',
  soUmaSelecao: 'This page shows a selection. The full text includes all items.',
  pdf: {
    compartilhar: 'Share PDF',
    gerando: 'Creating the PDF…',
    antes:
      'The PDF leaves the app only when you share it. Anyone who gets it can read everything in it.',
    falhou: 'We couldn’t share the PDF right now. Try again.',
  },
  texto: {
    ver: 'See the full text',
    titulo: 'Full text',
    copiar: 'Copy text',
    copiado: 'Text copied',
    compartilhar: 'Share text',
    falhou: 'We couldn’t copy or share right now. Try again.',
  },
}
