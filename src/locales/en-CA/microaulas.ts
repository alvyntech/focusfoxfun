import type { Textos } from '..'

export const microaulas: Textos['microaulas'] = {
  titulo: 'Mini lessons',
  descricao: 'One idea at a time. Pick what fits your day.',
  lida: 'Read',
  passo: (posicao, total) => `Step ${posicao} of ${total}`,
  anterior: 'Previous step',
  paraTentar: 'Try this today',
  opcional: 'Optional',
  tentarHoje: 'I’ll try today',
  soLi: 'Just read',
  ondeFica:
    'The idea stays on your home screen until the end of the day. It replaces any earlier one.',
  naoGuardou: 'We couldn’t save this right now. Try again.',
}
