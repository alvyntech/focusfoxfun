import type { Textos } from '..'

export const navegacao: Textos['navegacao'] = {
  marca: 'Pipali',
  abas: {
    inicio: 'Home',
    juntos: 'Together',
    microaulas: 'Mini lessons',
    diario: 'Journal',
    resumo: 'Summary',
  },
  abaNoIOS: (nome, posicao, total) => `${nome}, tab ${posicao} of ${total}`,
  menu: 'Menu',
  abrirMenu: 'Open menu',
  fecharMenu: 'Close menu',
  ajustes: 'Settings',
  seguranca: 'Safety',
  voltar: 'Back',
}
