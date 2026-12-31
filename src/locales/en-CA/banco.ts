import type { Textos } from '..'

const NAO_APAGOU = 'Nothing was deleted because of this problem.'
const JA_APAGOU =
  'Everything was deleted, as you asked. The only step left is starting a new journal.'

const falhas = (oQueApagou: string): Textos['banco']['falhas'] => ({
  'cofre-indisponivel': {
    titulo: 'We couldn’t read your journal’s key',
    paragrafos: [
      'Your journal is protected by a key kept in this device’s secure storage, which did not respond just now.',
      oQueApagou,
      'Unlock your device and try again. If this keeps happening, restart your device.',
    ],
  },
  'chave-ausente': {
    titulo: 'Your journal is here, but its key is missing',
    paragrafos: [
      'The key that opens your journal stays on the device where the journal was created. It can be missing after you restore a backup or change devices.',
      oQueApagou,
      'If you still have your old device, your journal still opens there.',
    ],
  },
  'banco-ilegivel': {
    titulo: 'We couldn’t open your journal',
    paragrafos: [
      'The app could not open or create the journal file on this device.',
      oQueApagou,
      'Check that your device has free space. Then close the app, open it again and try once more.',
    ],
  },
  'nao-atualizou': {
    titulo: 'We couldn’t get your journal ready',
    paragrafos: [
      'Your journal opened, but the app could not prepare it for this version. Nothing in it has changed.',
      oQueApagou,
      'Check that your device has free space and try again. If this keeps happening, install the latest version of FocusFoxFun.',
    ],
  },
  'banco-mais-novo': {
    titulo: 'Your journal needs a newer version of the app',
    paragrafos: [
      'This journal was saved by a newer version of FocusFoxFun, and this version cannot read everything in it.',
      oQueApagou,
      'Install the latest version of FocusFoxFun to open your journal.',
    ],
  },
  'apagar-incompleto': {
    titulo: 'Deleting is not finished',
    paragrafos: [
      'Part of what the app saved is still on this device.',
      'Try again. If this keeps happening, close the app and open it again: it finishes deleting before starting a new journal.',
    ],
  },
  'arquivo-legivel': {
    titulo: 'Your journal file is not protected',
    paragrafos: [
      'The app found a journal file on this device that is not encrypted. It will not open that file or save anything to it.',
      oQueApagou,
    ],
  },
  'sem-cifra': {
    titulo: 'This version of the app does not protect your journal',
    paragrafos: [
      'The app could not confirm that your journal would be encrypted, so it will not save anything.',
      oQueApagou,
      'Install the latest version of FocusFoxFun.',
    ],
  },
})

export const banco: Textos['banco'] = {
  tentarDeNovo: 'Try again',
  tentando: 'Trying…',
  falhas: falhas(NAO_APAGOU),
  falhasDepoisDeApagar: falhas(JA_APAGOU),
  copiaEmEspera:
    'The copy you chose is ready to be restored. Tap Try again. If the app closes first, choose the file again on the welcome screen.',
  seNaoAbrir: 'If it still won’t open',
  saidas:
    'You can restore a copy you saved or start a new journal. Either way, the journal that won’t open is removed from this device. The app explains and asks first.',
  recomecar: {
    titulo: 'Start over',
    oQueSai:
      'The journal that won’t open is removed from this device, with everything in it. The key in secure storage, if there is one, the app’s temporary files and settings such as language and theme are removed too.',
    semVolta:
      'This cannot be undone. Without a copy, no one can recover what is in it, not even us.',
    comCopia:
      'If you saved a copy, close this and choose Restore a copy. A copy saved outside the app stays where it is.',
    apagar: 'Delete and start over',
    confirmar: {
      titulo: 'Delete the journal that won’t open?',
      mensagem:
        'It will be deleted from this device. This cannot be undone. The app will try to open it once more first.',
    },
  },
  voltouAAbrir: {
    titulo: 'Your journal opened',
    mensagem: 'The app tried once more and it worked. Nothing was deleted or replaced.',
  },
  copiaNaoEntrou: {
    titulo: 'The copy was not restored',
    mensagem:
      'The journal that wouldn’t open is gone, but we couldn’t put the copy in its place. The copy file is still where you saved it. Tap “I already have a copy” to try again.',
  },
}
