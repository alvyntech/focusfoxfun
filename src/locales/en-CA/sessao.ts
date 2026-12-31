import type { Textos } from '..'

export const sessao: Textos['sessao'] = {
  titulo: 'Session',
  etapa: (posicao, total) => `Activity ${posicao} of ${total}`,
  paraOAdulto: 'For the grown-up',
  pausar: 'Take a break',
  pausada: 'We can wait.',
  retomar: 'Resume',
  encerrar: 'End this session',
  encerrarCurto: 'End',
  pular: 'Skip activity',
  proxima: 'Next activity',
  terminamos: 'All done',
  naoGuardou: 'We couldn’t save just now. The activity is still open. Try again.',
  indisponivel: 'This activity isn’t available right now. You can skip it or end the session.',
  fim: {
    titulo: 'Time to put the screen away',
    descricao: 'This session is over. You can put the device away.',
    ideia: 'An idea for later',
    opcional: 'It’s optional, for whenever you like.',
    voltar: 'Back home',
  },
}
