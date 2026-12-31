import type { Textos } from '..'

const NAO_APAGOU = 'Ce problème n’a rien supprimé.'
const JA_APAGOU =
  'Tout a été supprimé, comme vous l’avez demandé. Il reste seulement à commencer un nouveau journal.'

const falhas = (oQueApagou: string): Textos['banco']['falhas'] => ({
  'cofre-indisponivel': {
    titulo: 'Impossible de lire la clé de votre journal',
    paragrafos: [
      'Votre journal est protégé par une clé gardée dans le stockage sécurisé de l’appareil, qui n’a pas répondu.',
      oQueApagou,
      'Déverrouillez l’appareil et réessayez. Si le problème persiste, redémarrez l’appareil.',
    ],
  },
  'chave-ausente': {
    titulo: 'Votre journal est ici, mais sa clé est absente',
    paragrafos: [
      'La clé qui ouvre votre journal reste sur l’appareil où il a été créé. Elle peut manquer après la restauration d’une sauvegarde ou un changement d’appareil.',
      oQueApagou,
      'Si vous avez encore votre ancien appareil, votre journal s’y ouvre toujours.',
    ],
  },
  'banco-ilegivel': {
    titulo: 'Impossible d’ouvrir votre journal',
    paragrafos: [
      'L’appli n’a pas pu ouvrir ou créer le fichier du journal sur cet appareil.',
      oQueApagou,
      'Vérifiez qu’il reste de l’espace libre sur l’appareil. Fermez ensuite l’appli, rouvrez-la et réessayez.',
    ],
  },
  'nao-atualizou': {
    titulo: 'Impossible de préparer votre journal',
    paragrafos: [
      'Votre journal s’est ouvert, mais l’appli n’a pas pu le préparer pour cette version. Son contenu n’a pas changé.',
      oQueApagou,
      'Vérifiez qu’il reste de l’espace libre sur l’appareil et réessayez. Si le problème persiste, installez la dernière version de FocusFoxFun.',
    ],
  },
  'banco-mais-novo': {
    titulo: 'Votre journal exige une version plus récente de l’appli',
    paragrafos: [
      'Ce journal a été enregistré par une version plus récente de FocusFoxFun, et celle-ci ne peut pas tout lire.',
      oQueApagou,
      'Installez la dernière version de FocusFoxFun pour ouvrir votre journal.',
    ],
  },
  'apagar-incompleto': {
    titulo: 'La suppression n’est pas terminée',
    paragrafos: [
      'Une partie de ce que l’appli a enregistré est encore sur cet appareil.',
      'Réessayez. Si le problème persiste, fermez l’appli et rouvrez-la : elle termine la suppression avant de commencer un nouveau journal.',
    ],
  },
  'arquivo-legivel': {
    titulo: 'Le fichier de votre journal n’est pas protégé',
    paragrafos: [
      'L’appli a trouvé sur cet appareil un fichier de journal qui n’est pas chiffré. Elle n’ouvrira pas ce fichier et n’y enregistrera rien.',
      oQueApagou,
    ],
  },
  'sem-cifra': {
    titulo: 'Cette version de l’appli ne protège pas votre journal',
    paragrafos: [
      'L’appli n’a pas pu confirmer que votre journal serait chiffré. Elle n’enregistrera donc rien.',
      oQueApagou,
      'Installez la dernière version de FocusFoxFun.',
    ],
  },
})

export const banco: Textos['banco'] = {
  tentarDeNovo: 'Réessayer',
  tentando: 'Nouvel essai…',
  falhas: falhas(NAO_APAGOU),
  falhasDepoisDeApagar: falhas(JA_APAGOU),
  copiaEmEspera:
    'La copie que vous avez choisie est prête à être restaurée. Touchez Réessayer. Si l’appli se ferme avant, choisissez de nouveau le fichier dans l’écran de bienvenue.',
  seNaoAbrir: 'S’il ne s’ouvre toujours pas',
  saidas:
    'Vous pouvez restaurer une copie que vous avez enregistrée ou commencer un nouveau journal. Dans les deux cas, le journal qui ne s’ouvre pas est retiré de cet appareil. L’appli explique et demande avant.',
  recomecar: {
    titulo: 'Recommencer',
    oQueSai:
      'Le journal qui ne s’ouvre pas est retiré de cet appareil, avec tout son contenu. La clé du stockage sécurisé, s’il y en a une, les fichiers temporaires de l’appli et les réglages, comme la langue et le thème, sont retirés aussi.',
    semVolta:
      'Cette action est irréversible. Sans copie, personne ne peut récupérer son contenu, pas même nous.',
    comCopia:
      'Si vous avez enregistré une copie, fermez ceci et choisissez Restaurer une copie. Une copie gardée hors de l’appli reste où elle est.',
    apagar: 'Supprimer et recommencer',
    confirmar: {
      titulo: 'Supprimer le journal qui ne s’ouvre pas?',
      mensagem:
        'Il sera supprimé de cet appareil. Cette action est irréversible. L’appli essaiera d’abord de l’ouvrir une dernière fois.',
    },
  },
  voltouAAbrir: {
    titulo: 'Votre journal s’est ouvert',
    mensagem: 'L’appli a essayé une fois de plus et a réussi. Rien n’a été supprimé ni remplacé.',
  },
  copiaNaoEntrou: {
    titulo: 'La copie n’a pas été restaurée',
    mensagem:
      'Le journal qui ne s’ouvrait pas a été retiré, mais la copie n’a pas pu être mise à sa place. Le fichier de la copie est toujours là où vous l’avez enregistré. Touchez « J’ai déjà une copie » pour réessayer.',
  },
}
