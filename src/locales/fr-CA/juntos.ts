import type { Textos } from '..'

export const juntos: Textos['juntos'] = {
  titulo: 'Ensemble',
  semCompromisso: 'Sans pression. Vous pouvez arrêter à tout moment.',
  trio: 'Pour cette séance',
  selecionadas: (quantas) => `Sélection : ${quantas} sur 3`,
  comecar: 'Commencer',
  naoComecou: 'Impossible de commencer pour le moment. Réessayez.',
  outraCombinacao: 'Un autre trio',
  escolha: 'Choisissez trois jeux',
  comoEscolher: 'Touchez un choix pour le retirer. L’ordre de sélection donne l’ordre des jeux.',
  jaSaoTres: 'Vous en avez déjà trois. Touchez un jeu choisi pour libérer une place.',
  naOrdem: (titulo, posicao) => `${titulo}, ${posicao} sur 3`,
  aberta: {
    titulo: 'Vous avez une séance ouverte',
    descricao: 'Elle reprend là où vous étiez.',
    retomar: 'Reprendre la séance',
  },
  segundaSessao:
    'Vous avez déjà fait une séance aujourd’hui. Vous pouvez la remettre à un autre jour.',
}
