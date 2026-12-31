import type { Textos } from '..'

const NAO_APAGOU = 'Ce problème n’a rien supprimé.'

export const banco: Textos['banco'] = {
  tentarDeNovo: 'Réessayer',
  tentando: 'Nouvel essai…',
  falhas: {
    'cofre-indisponivel': {
      titulo: 'Impossible de lire la clé de votre journal',
      paragrafos: [
        'Votre journal est protégé par une clé gardée dans le stockage sécurisé de l’appareil, qui n’a pas répondu.',
        NAO_APAGOU,
        'Déverrouillez l’appareil et réessayez. Si le problème persiste, redémarrez l’appareil.',
      ],
    },
    'chave-ausente': {
      titulo: 'Votre journal est ici, mais sa clé est absente',
      paragrafos: [
        'La clé qui ouvre votre journal reste sur l’appareil où il a été créé. Elle peut manquer après la restauration d’une sauvegarde ou un changement d’appareil.',
        NAO_APAGOU,
        'Si vous avez encore votre ancien appareil, votre journal s’y ouvre toujours.',
      ],
    },
    'banco-ilegivel': {
      titulo: 'Impossible d’ouvrir votre journal',
      paragrafos: [
        'L’appli n’a pas pu ouvrir ou créer le fichier du journal sur cet appareil.',
        NAO_APAGOU,
        'Vérifiez qu’il reste de l’espace libre sur l’appareil. Fermez ensuite l’appli, rouvrez-la et réessayez.',
      ],
    },
    'nao-atualizou': {
      titulo: 'Impossible de préparer votre journal',
      paragrafos: [
        'Votre journal s’est ouvert, mais l’appli n’a pas pu le préparer pour cette version. Son contenu n’a pas changé.',
        'Vérifiez qu’il reste de l’espace libre sur l’appareil et réessayez. Si le problème persiste, installez la dernière version de Pipali.',
      ],
    },
    'banco-mais-novo': {
      titulo: 'Votre journal exige une version plus récente de l’appli',
      paragrafos: [
        'Ce journal a été enregistré par une version plus récente de Pipali, et celle-ci ne peut pas tout lire.',
        NAO_APAGOU,
        'Installez la dernière version de Pipali pour ouvrir votre journal.',
      ],
    },
    'arquivo-legivel': {
      titulo: 'Le fichier de votre journal n’est pas protégé',
      paragrafos: [
        'L’appli a trouvé sur cet appareil un fichier de journal qui n’est pas chiffré. Elle n’ouvrira pas ce fichier et n’y enregistrera rien.',
        NAO_APAGOU,
      ],
    },
    'sem-cifra': {
      titulo: 'Cette version de l’appli ne protège pas votre journal',
      paragrafos: [
        'L’appli n’a pas pu confirmer que votre journal serait chiffré. Elle n’enregistrera donc rien.',
        NAO_APAGOU,
        'Installez la dernière version de Pipali.',
      ],
    },
  },
}
