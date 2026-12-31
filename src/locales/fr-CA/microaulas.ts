import type { Textos } from '..'

export const microaulas: Textos['microaulas'] = {
  titulo: 'Mini-leçons',
  descricao: 'Une idée à la fois. Choisissez ce qui vous convient aujourd’hui.',
  lida: 'Lue',
  passo: (posicao, total) => `Étape ${posicao} sur ${total}`,
  anterior: 'Étape précédente',
  paraTentar: 'À essayer aujourd’hui',
  opcional: 'Facultatif',
  tentarHoje: 'Je vais essayer aujourd’hui',
  soLi: 'J’ai lu',
  ondeFica:
    'L’idée reste sur l’écran d’accueil jusqu’à la fin de la journée et remplace la précédente, s’il y en a une.',
  naoGuardou: 'Impossible d’enregistrer pour le moment. Réessayez.',
}
