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
  brincar: {
    bolha: { nome: (numero) => `Bulle ${numero}`, inteira: 'Entière', estourada: 'Plop' },
    torre: { noChao: 'Blocs au sol', um: 'Un bloc', dois: 'Deux blocs', tres: 'Une tour' },
    flor: { fechada: 'Fermée', aberta: 'Ouverte' },
    bola: { deUmLado: 'De ce côté', doOutro: 'De l’autre côté' },
    raposa: { aVista: 'Le voilà', escondida: 'Où est-il ?' },
    tambor: { silencio: 'En silence', umaMao: 'Boum', outraMao: 'Toc' },
    figuras: { bola: 'Balle', livro: 'Livre' },
    tempo: { sol: 'Soleil', chuva: 'Pluie' },
    jardim: { broto: 'Une pousse', crescendo: 'Ça pousse', planta: 'Une plante' },
    pipa: { embaixo: 'En bas', emCima: 'En haut' },
    musica: { pausa: 'Une pause', som: 'Un son' },
    ordem: {
      lanche: 'D’abord la collation, puis le livre',
      livro: 'D’abord le livre, puis la collation',
    },
  },
  fim: {
    titulo: 'Place au jeu sans écran',
    descricao: 'La séance est terminée. Vous pouvez ranger l’appareil.',
    ideia: 'Une idée pour plus tard',
    opcional: 'C’est facultatif, quand vous voudrez.',
    voltar: 'Retour à l’accueil',
  },
}
