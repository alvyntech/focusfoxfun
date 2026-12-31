import type { Textos } from '..'

export const resumo: Textos['resumo'] = {
  titulo: 'Résumé',
  periodo: '14 derniers jours',
  perguntas: {
    titulo: 'Questions de la famille',
    ajuda: 'Elles restent ici jusqu’à ce que vous les supprimiez.',
    nova: 'Nouvelle question',
    exemplo: 'Que voulez-vous demander au pédiatre?',
    adicionar: 'Ajouter',
    editar: 'Modifier la question',
    apagar: 'Supprimer la question',
    confirmar: 'Supprimer cette question?',
    apagada: 'Question supprimée.',
    vazio: 'Aucune question pour le moment.',
  },
  idioma: 'Langue du résumé',
  idiomaNaoTrocou: 'Impossible de changer la langue du résumé pour le moment. Réessayez.',
  idiomaDoQueFoiEscrito: 'Les questions et les notes gardent leur langue d’origine.',
  soOQueRegistrou: 'Les nombres indiquent seulement ce que la famille a noté.',
  previa: 'Aperçu',
  ampliar: 'Agrandir',
  reduzir: 'Réduire',
  dicaDaPagina: 'Glissez sur le côté pour lire toute la page.',
  cabeTudo: 'Tout tient sur une page.',
  soUmaSelecao: 'Cette page présente une sélection. Le texte intégral comprend tous les éléments.',
  pdf: {
    compartilhar: 'Partager le PDF',
    gerando: 'Création du PDF…',
    antes:
      'Le PDF ne quitte l’appli que si vous le partagez. Toute personne qui le reçoit peut tout y lire.',
    falhou: 'Impossible de partager le PDF pour le moment. Réessayez.',
  },
  texto: {
    ver: 'Voir le texte intégral',
    titulo: 'Texte intégral',
    copiar: 'Copier le texte',
    copiado: 'Texte copié',
    compartilhar: 'Partager le texte',
    falhou: 'Impossible de copier ou de partager pour le moment. Réessayez.',
  },
}
