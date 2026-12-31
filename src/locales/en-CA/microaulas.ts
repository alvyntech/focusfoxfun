import type { Textos } from '..'

export const microaulas: Textos['microaulas'] = {
  titulo: 'Mini lessons',
  emBreve:
    'This is where you will read one idea at a time, in three steps. It is still being built.',
  descricao: 'One idea at a time. Pick what fits your day.',
  lida: 'Read',
  passo: (posicao, total) => `Step ${posicao} of ${total}`,
  paraTentar: 'Try this today',
  opcional: 'Optional',
  tentarHoje: 'I’ll try today',
  soLi: 'Just read',
  ficouNoInicio: 'The idea is on your home screen.',
}
