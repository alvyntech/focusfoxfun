import type { Textos } from '..'

export const boasVindas: Textos['boasVindas'] = {
  inicio: {
    titulo: 'Time for the two of you.',
    descricao: 'Play ideas and a family journal while you wait for an assessment or services.',
    comecar: 'Get started',
  },
  quem: {
    titulo: 'Who’s with you?',
    descricao: 'The age group determines what the app shows. The nickname stays on this device.',
  },
  conforto: {
    titulo: 'Make it yours.',
    descricao: 'Sound starts off. You can change everything later in Settings.',
    abrir: 'Open the app',
  },
  oQueNaoFaz:
    'This app does not monitor entries, screen or diagnose. It does not replace therapy or medical care.',
  semConta: 'This app works without an account or internet. What you write stays on this device.',
  passo: (atual, total) => `Step ${atual} of ${total}`,
}
