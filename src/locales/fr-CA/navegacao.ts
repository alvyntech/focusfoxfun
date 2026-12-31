import type { Textos } from '..'

export const navegacao: Textos['navegacao'] = {
  marca: 'FocusFoxFun',
  /** Parte da marca: fica em inglês em todos os idiomas. */
  lema: 'Play while you wait',
  abas: {
    inicio: 'Accueil',
    juntos: 'Ensemble',
    microaulas: 'Mini-leçons',
    diario: 'Journal',
    resumo: 'Résumé',
  },
  abaNoIOS: (nome, posicao, total) => `${nome}, onglet ${posicao} sur ${total}`,
  menu: 'Menu',
  abrirMenu: 'Ouvrir le menu',
  fecharMenu: 'Fermer le menu',
  ajustes: 'Réglages',
  seguranca: 'Sécurité',
  voltar: 'Retour',
}
