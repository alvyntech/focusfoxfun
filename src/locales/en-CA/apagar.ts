import type { Textos } from '..'

export const apagar: Textos['apagar'] = {
  titulo: 'Delete everything',
  resumo:
    'Removes everything from this device and goes back to the welcome screens. The app explains and asks first.',
  abrir: 'See how to delete everything',
  oQueSai:
    'This removes the profile, entries, questions, sessions, mini lessons read and settings, such as language and theme, from this device. It also removes the key that protects your journal and the app’s temporary files.',
  semVolta: 'This cannot be undone, and we cannot recover anything either.',
  oQueFica:
    'Anything you already saved or sent outside the app stays where it is, such as an encrypted copy, a summary or an export.',
  copiaAntes: 'Want to save a copy first?',
  explicaCopia: 'With the copy and its password, you can bring everything back later.',
  apagar: 'Delete everything',
  naoComecou: 'We couldn’t delete anything right now. Everything is still here. Try again.',
  confirmar: {
    titulo: 'Delete everything now?',
    mensagem:
      'The profile, journal, questions, sessions and settings will be deleted from this device. This cannot be undone.',
  },
  apagando: 'Deleting…',
  apagado: {
    titulo: 'Everything was deleted',
    mensagem: 'What you wrote is no longer on this device.',
  },
}
