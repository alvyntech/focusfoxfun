import type { Textos } from '..'

export const documento: Textos['documento'] = {
  titulo: 'Résumé pour le rendez-vous',
  perguntas: 'Questions de la famille',
  semPerguntas: 'Aucune question ajoutée.',
  contagens: 'Notes par thème',
  registros: 'Notes par date',
  semRegistros: 'Aucune note pour cette période.',
  outrosItens: (quantos) =>
    quantos === 1
      ? '+ 1 autre élément dans le texte intégral.'
      : `+ ${quantos} autres éléments dans le texte intégral.`,
  origem: 'Notes de la famille. Sans évaluation clinique.',
}
