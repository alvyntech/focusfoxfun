import type { Textos } from '..'

export const navegacao: Textos['navegacao'] = {
  marca: 'FocusFoxFun',
  /** Parte da marca: fica em inglês em todos os idiomas. */
  lema: 'Play while you wait',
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
