import type { Textos } from '..'

export const sessao: Textos['sessao'] = {
  titulo: 'Séance',
  emBreve: 'Vos jeux apparaîtront ici, un à la fois. Cette partie est encore en construction.',
  etapa: (posicao, total) => `Jeu ${posicao} sur ${total}`,
  paraOAdulto: 'Pour l’adulte',
  pausar: 'Faire une pause',
  pausada: 'On peut attendre.',
  retomar: 'Reprendre',
  encerrar: 'Terminer la séance',
  pular: 'Passer ce jeu',
  proxima: 'Jeu suivant',
  terminamos: 'On a fini',
  fim: {
    titulo: 'Place au jeu sans écran',
    descricao:
      'La séance est terminée. Vous pouvez ranger l’appareil. L’idée ci-dessous est facultative.',
    ideia: 'Une idée pour plus tard',
    voltar: 'Retour à l’accueil',
  },
}
