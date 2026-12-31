import type { Textos } from '..'

export const ajustes: Textos['ajustes'] = {
  titulo: 'Settings',
  emBreve:
    'This is where you will also change sound, motion, text and theme. It is still being built.',
  idioma: {
    titulo: 'Language',
    pergunta: 'App language',
    oQueNaoMuda: 'Your help contacts and what you wrote don’t change with the language.',
  },
  naoGuardou: 'The change is on now, but we couldn’t save it. It may be lost when the app closes.',
  conforto: {
    titulo: 'Sensory settings',
    som: 'Sound',
    animacoes: 'Animations',
    reduzidoNoAparelho: 'Your device is set to reduce motion.',
    textoMaior: 'Larger text',
    tema: 'Theme',
    temas: {
      sistema: 'Device default',
      claro: 'Light',
      escuro: 'Dark',
    },
  },
}
