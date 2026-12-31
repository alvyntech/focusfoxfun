import type { Textos } from '..'

const NAO_APAGOU = 'Nothing was deleted because of this problem.'

export const banco: Textos['banco'] = {
  tentarDeNovo: 'Try again',
  tentando: 'Trying…',
  falhas: {
    'cofre-indisponivel': {
      titulo: 'We couldn’t read your journal’s key',
      paragrafos: [
        'Your journal is protected by a key kept in this device’s secure storage, which did not respond just now.',
        NAO_APAGOU,
        'Unlock your device and try again. If this keeps happening, restart your device.',
      ],
    },
    'chave-ausente': {
      titulo: 'Your journal is here, but its key is missing',
      paragrafos: [
        'The key that opens your journal stays on the device where the journal was created. It can be missing after you restore a backup or change devices.',
        NAO_APAGOU,
        'If you still have your old device, your journal still opens there.',
      ],
    },
    'banco-ilegivel': {
      titulo: 'We couldn’t open your journal',
      paragrafos: [
        'The app could not open or create the journal file on this device.',
        NAO_APAGOU,
        'Check that your device has free space. Then close the app, open it again and try once more.',
      ],
    },
    'nao-atualizou': {
      titulo: 'We couldn’t get your journal ready',
      paragrafos: [
        'Your journal opened, but the app could not prepare it for this version. Nothing in it has changed.',
        'Check that your device has free space and try again. If this keeps happening, install the latest version of Pipali.',
      ],
    },
    'banco-mais-novo': {
      titulo: 'Your journal needs a newer version of the app',
      paragrafos: [
        'This journal was saved by a newer version of Pipali, and this version cannot read everything in it.',
        NAO_APAGOU,
        'Install the latest version of Pipali to open your journal.',
      ],
    },
    'arquivo-legivel': {
      titulo: 'Your journal file is not protected',
      paragrafos: [
        'The app found a journal file on this device that is not encrypted. It will not open that file or save anything to it.',
        NAO_APAGOU,
      ],
    },
    'sem-cifra': {
      titulo: 'This version of the app does not protect your journal',
      paragrafos: [
        'The app could not confirm that your journal would be encrypted, so it will not save anything.',
        NAO_APAGOU,
        'Install the latest version of Pipali.',
      ],
    },
  },
}
