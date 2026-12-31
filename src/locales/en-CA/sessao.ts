import type { Textos } from '..'

export const sessao: Textos['sessao'] = {
  titulo: 'Session',
  emBreve: 'Your activities will appear here, one at a time. This part is still being built.',
  etapa: (posicao, total) => `Activity ${posicao} of ${total}`,
  paraOAdulto: 'For the grown-up',
  pausar: 'Take a break',
  pausada: 'We can wait.',
  retomar: 'Resume',
  encerrar: 'End this session',
  pular: 'Skip activity',
  proxima: 'Next activity',
  terminamos: 'All done',
  fim: {
    titulo: 'Time to put the screen away',
    descricao: 'This session is over. You can put the device away. The idea below is optional.',
    ideia: 'An idea for later',
    voltar: 'Back home',
  },
}
