import type { Textos } from '..'

export const perfil: Textos['perfil'] = {
  titulo: 'Profile',
  apelido: 'Nickname (optional)',
  ajudaDoApelido: 'No full name, photo or diagnosis needed.',
  faixa: 'Age group',
  faixas: {
    abaixo_de_2: 'Under 2',
    '2_a_3': '2 to 3 years',
    '4_a_5': '4 to 5 years',
  },
  soOAdulto:
    'At this age, only the adult uses the app. Mini lessons and the journal are still available.',
  atualizado: 'Profile updated.',
  semApelido: 'No nickname',
  mudar: 'Edit profile',
  trocarNaoApaga: 'Changing the age group doesn’t delete any entries.',
  faltaFaixa: 'Choose an age group to continue.',
}
