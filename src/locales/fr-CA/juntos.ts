import type { Textos } from '..'

export const juntos: Textos['juntos'] = {
  titulo: 'Ensemble',
  emBreve: 'C’est ici que vous choisirez trois jeux. Cette partie est encore en construction.',
  abrirSessao: 'Ouvrir la séance',
  escolha: 'Choisissez trois jeux',
  comoEscolher: 'Touchez un choix pour le retirer. L’ordre de sélection donne l’ordre des jeux.',
  selecionadas: (quantas) => `Sélection : ${quantas} sur 3`,
  limpar: 'Effacer la sélection',
  outraCombinacao: 'Un autre trio',
  comecar: 'Commencer',
  semCompromisso: 'Sans pression. Vous pouvez arrêter à tout moment.',
  segundaSessao:
    'Vous avez déjà fait une séance aujourd’hui. Vous pouvez la remettre à un autre jour.',
}
