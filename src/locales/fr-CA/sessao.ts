import type { Textos } from '..'

export const sessao: Textos['sessao'] = {
  titulo: 'Séance',
  etapa: (posicao, total) => `Jeu ${posicao} sur ${total}`,
  paraOAdulto: 'Pour l’adulte',
  pausar: 'Faire une pause',
  pausada: 'On peut attendre.',
  retomar: 'Reprendre',
  encerrar: 'Terminer la séance',
  encerrarCurto: 'Terminer',
  pular: 'Passer ce jeu',
  proxima: 'Jeu suivant',
  terminamos: 'On a fini',
  naoGuardou: 'Impossible d’enregistrer pour le moment. Le jeu reste ouvert. Réessayez.',
  indisponivel:
    'Ce jeu n’est pas offert pour le moment. Vous pouvez le passer ou terminer la séance.',
  fim: {
    titulo: 'Place au jeu sans écran',
    descricao: 'La séance est terminée. Vous pouvez ranger l’appareil.',
    ideia: 'Une idée pour plus tard',
    opcional: 'C’est facultatif, quand vous voudrez.',
    voltar: 'Retour à l’accueil',
  },
}
