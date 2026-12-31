import type { Textos } from '..'

export const perfil: Textos['perfil'] = {
  titulo: 'Profil',
  apelido: 'Surnom (facultatif)',
  ajudaDoApelido: 'Pas de nom complet, de photo ni de diagnostic.',
  faixa: 'Groupe d’âge',
  faixas: {
    abaixo_de_2: 'Moins de 2 ans',
    '2_a_3': '2 à 3 ans',
    '4_a_5': '4 à 5 ans',
  },
  soOAdulto:
    'À cet âge, seul l’adulte utilise l’appli. Les mini-leçons et le journal restent accessibles.',
  atualizado: 'Profil mis à jour.',
  semApelido: 'Sans surnom',
  mudar: 'Modifier le profil',
  trocarNaoApaga: 'Changer de groupe d’âge ne supprime aucune note.',
  faltaFaixa: 'Choisissez un groupe d’âge pour continuer.',
}
