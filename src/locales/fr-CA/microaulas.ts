import type { Textos } from '..'

export const microaulas: Textos['microaulas'] = {
  titulo: 'Mini-leçons',
  emBreve:
    'C’est ici que vous lirez une idée à la fois, en trois étapes. Cette partie est encore en construction.',
  descricao: 'Une idée à la fois. Choisissez ce qui vous convient aujourd’hui.',
  lida: 'Lue',
  passo: (posicao, total) => `Étape ${posicao} sur ${total}`,
  paraTentar: 'À essayer aujourd’hui',
  opcional: 'Facultatif',
  tentarHoje: 'Je vais essayer aujourd’hui',
  soLi: 'J’ai lu',
  ficouNoInicio: 'L’idée est sur l’écran d’accueil.',
}
