import type { Textos } from '..'

export const juntos: Textos['juntos'] = {
  titulo: 'Together',
  semCompromisso: 'No pressure. You can stop whenever you like.',
  trio: 'For this session',
  selecionadas: (quantas) => `Selected: ${quantas} of 3`,
  comecar: 'Start now',
  naoComecou: 'We couldn’t start just now. Try again.',
  outraCombinacao: 'Another mix',
  escolha: 'Choose three activities',
  comoEscolher: 'Tap a choice to remove it. The order you pick is the order you’ll play.',
  jaSaoTres: 'You already have three. Tap a chosen one to make room.',
  naOrdem: (titulo, posicao) => `${titulo}, ${posicao} of 3`,
  aberta: {
    titulo: 'You have an open session',
    descricao: 'It picks up where you left off.',
    retomar: 'Resume the session',
  },
  segundaSessao: 'You’ve had a session today. It’s fine to leave this for another day.',
}
