import type { Textos } from '..'

export const ajustes: Textos['ajustes'] = {
  titulo: 'Settings',
  idioma: {
    titulo: 'Language',
    pergunta: 'App language',
    oQueNaoMuda: 'Your help contacts and what you wrote don’t change with the language.',
  },
  naoGuardou: 'The change is on now, but we couldn’t save it. It may be lost when the app closes.',
  conforto: {
    titulo: 'Sensory settings',
    som: 'Sound',
    ajudaDoSom:
      'In Together, the drum and the note make a soft sound when someone taps them. In your device’s silent mode, they stay quiet.',
    animacoes: 'Animations',
    reduzidoNoAparelho: 'Your device is set to reduce motion.',
    textoMaior: 'Larger text',
    somaAoAparelho: 'Makes text bigger than your device setting.',
    tema: 'Theme',
    temas: {
      sistema: 'Device default',
      claro: 'Light',
      escuro: 'Dark',
    },
  },
}
