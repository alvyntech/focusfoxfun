import type { Textos } from '..'

const NADA_MUDOU = 'Nothing changed on this device.'

export const copia: Textos['copia'] = {
  secao: 'Encrypted copy',
  descricao:
    'What you write stays on this device only. A password-protected copy is the only way to move everything to another device or recover what was lost.',
  abrirGuardar: 'Save a copy',
  abrirTrazer: 'Restore a copy',
  jaTenho: 'I already have a copy',
  mostrarSenha: 'Show password',
  esconderSenha: 'Hide password',
  guardar: {
    titulo: 'Save a copy',
    descricao:
      'The copy is a file with the profile, entries, questions, sessions and mini lessons read, as they are now. Without the password, no one can read what is in it.',
    semRecuperacao:
      'The password cannot be recovered, not even by us. Without it, the copy will not open. Write it down somewhere safe.',
    foraDoAparelho:
      'Keep the file somewhere other than this device. If the device is lost or the app is deleted, only the copy can bring everything back.',
    senha: 'Create a password for the copy',
    ajudaDaSenha:
      'At least 10 characters. Three or four words that only you would put together work well.',
    repetir: 'Type the password again',
    senhaCurta: 'Use at least 10 characters.',
    senhaDiferente: 'The two passwords don’t match.',
    criar: 'Create the copy',
    criando: 'Protecting the copy…',
    naoCriou: 'We couldn’t create the copy right now. Nothing changed in the app. Try again.',
    pronta: 'Your copy is ready',
    salva: 'Your copy is in the folder you chose',
    ondeGuardar:
      'Choose where to keep the file. If you don’t, the copy is lost when you leave this screen.',
    salvarEmPasta: 'Save to a folder',
    compartilhar: 'Share',
    compartilharOuSalvar: 'Share or save',
    naoEntregou: 'We couldn’t save the file there. Try again or choose another place.',
  },
  trazer: {
    titulo: 'Restore a copy',
    descricao:
      'Choose the .focusfoxfun file you saved. Before changing anything, the app shows you what is in it.',
    escolher: 'Choose the file',
    escolherOutro: 'Choose another file',
    senha: 'Password for the copy',
    ajudaDaSenha: 'The password created with this copy.',
    abrir: 'Open the copy',
    abrindo: 'Checking the copy…',
    conferir: 'Check the copy',
    feitaEm: (dia) => `Created ${dia}`,
    registros: (n) => (n === 1 ? '1 journal entry' : `${n} journal entries`),
    perguntas: (n) => (n === 1 ? '1 family question' : `${n} family questions`),
    sessoes: (n) => (n === 1 ? '1 Together session' : `${n} Together sessions`),
    microaulas: (n) => (n === 1 ? '1 mini lesson read' : `${n} mini lessons read`),
    nesteAparelho: 'On this device',
    vaiSair: 'This is removed to make room for what is in the copy. The two are not combined.',
    naoAbre: 'A journal the app cannot open.',
    vaiSairSemAbrir:
      'It is removed to make room for the copy, and anything that was only in it is lost. The app’s temporary files and settings such as language and theme are removed too.',
    preferencias:
      'The app language, theme, animations and text size stay as they are on this device.',
    trocar: 'Replace with the copy',
    trocando: 'Restoring the copy…',
    restaurar: 'Use this copy',
    manter: 'Keep what is here',
    confirmar: {
      titulo: 'Replace everything with the copy?',
      mensagem:
        'What is saved in the app now will be deleted from this device. This cannot be undone.',
      semAbrir:
        'The journal that won’t open will be deleted from this device. This cannot be undone. The app will try to open it once more first.',
      trocar: 'Delete and replace',
    },
    restaurada: {
      titulo: 'Copy restored',
      mensagem: 'What was in the copy is now on this device.',
    },
  },
  falhas: {
    'nao-e-copia': `This file is not a FocusFoxFun copy. Look for one that ends in .focusfoxfun. ${NADA_MUDOU}`,
    incompleta: `Part of this file is missing. If it came by message or cable, send it again and try once more. ${NADA_MUDOU}`,
    'mais-nova': `This copy was made by a newer version of FocusFoxFun. Update the app and try again. ${NADA_MUDOU}`,
    'nao-abre': `The password did not open this copy. Check capital letters, spaces and accents. If the password is right, the file may have been altered. ${NADA_MUDOU}`,
    danificada: `The contents of this copy are damaged and it cannot be used. If you have another copy, try that one. ${NADA_MUDOU}`,
    'nao-leu': `We couldn’t read the copy right now. Try again. ${NADA_MUDOU}`,
    'nao-trocou': `We couldn’t restore the copy right now. Try again. ${NADA_MUDOU}`,
  },
}
