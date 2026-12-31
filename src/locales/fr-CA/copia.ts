import type { Textos } from '..'

const NADA_MUDOU = 'Rien n’a changé sur cet appareil.'

export const copia: Textos['copia'] = {
  secao: 'Copie chiffrée',
  descricao:
    'Ce que vous écrivez reste seulement sur cet appareil. Une copie protégée par un mot de passe est la seule façon de tout transférer vers un autre appareil ou de récupérer ce qui a été perdu.',
  abrirGuardar: 'Enregistrer une copie',
  abrirTrazer: 'Restaurer une copie',
  jaTenho: 'J’ai déjà une copie',
  mostrarSenha: 'Afficher le mot de passe',
  esconderSenha: 'Masquer le mot de passe',
  guardar: {
    titulo: 'Enregistrer une copie',
    descricao:
      'La copie est un fichier qui contient le profil, les notes, les questions, les séances et les mini-leçons lues, dans leur état actuel. Sans le mot de passe, personne ne peut lire son contenu.',
    semRecuperacao:
      'Le mot de passe ne peut pas être récupéré, même par nous. Sans lui, la copie ne s’ouvre pas. Notez-le dans un endroit sûr.',
    foraDoAparelho:
      'Gardez le fichier ailleurs que sur cet appareil. Si l’appareil est perdu ou si l’appli est supprimée, seule la copie permet de tout retrouver.',
    senha: 'Créez un mot de passe pour la copie',
    ajudaDaSenha:
      'Au moins 10 caractères. Trois ou quatre mots que personne d’autre ne réunirait conviennent bien.',
    repetir: 'Écrivez de nouveau le mot de passe',
    senhaCurta: 'Utilisez au moins 10 caractères.',
    senhaDiferente: 'Les deux mots de passe sont différents.',
    criar: 'Créer la copie',
    criando: 'Protection de la copie…',
    naoCriou:
      'Impossible de créer la copie pour le moment. Rien n’a changé dans l’appli. Réessayez.',
    pronta: 'La copie est prête',
    salva: 'La copie est dans le dossier choisi',
    ondeGuardar:
      'Choisissez où garder le fichier. Sinon, la copie sera perdue quand vous quitterez cet écran.',
    salvarEmPasta: 'Enregistrer dans un dossier',
    compartilhar: 'Partager',
    compartilharOuSalvar: 'Partager ou enregistrer',
    naoEntregou:
      'Impossible d’enregistrer le fichier à cet endroit. Réessayez ou choisissez un autre endroit.',
  },
  trazer: {
    titulo: 'Restaurer une copie',
    descricao:
      'Choisissez le fichier .focusfoxfun que vous avez enregistré. Avant de changer quoi que ce soit, l’appli vous montre son contenu.',
    escolher: 'Choisir le fichier',
    escolherOutro: 'Choisir un autre fichier',
    senha: 'Mot de passe de la copie',
    ajudaDaSenha: 'Le mot de passe créé avec cette copie.',
    abrir: 'Ouvrir la copie',
    abrindo: 'Vérification de la copie…',
    conferir: 'Vérifiez la copie',
    feitaEm: (dia) => `Créée le ${dia}`,
    registros: (n) => (n === 1 ? '1 note dans le journal' : `${n} notes dans le journal`),
    perguntas: (n) => (n === 1 ? '1 question de la famille' : `${n} questions de la famille`),
    sessoes: (n) => (n === 1 ? '1 séance Ensemble' : `${n} séances Ensemble`),
    microaulas: (n) => (n === 1 ? '1 mini-leçon lue' : `${n} mini-leçons lues`),
    nesteAparelho: 'Sur cet appareil',
    vaiSair:
      'Ces données seront supprimées et remplacées par celles de la copie. Les deux ne sont pas réunies.',
    naoAbre: 'Un journal que l’appli ne peut pas ouvrir.',
    vaiSairSemAbrir:
      'Il est retiré pour faire place à la copie, et ce qui n’était que là est perdu. Les fichiers temporaires de l’appli et les réglages, comme la langue et le thème, sont retirés aussi.',
    preferencias:
      'La langue de l’appli, le thème, les animations et la taille du texte restent tels quels sur cet appareil.',
    trocar: 'Remplacer par la copie',
    trocando: 'Restauration de la copie…',
    restaurar: 'Utiliser cette copie',
    manter: 'Garder ce qui est ici',
    confirmar: {
      titulo: 'Tout remplacer par la copie?',
      mensagem:
        'Ce qui est enregistré dans l’appli sera supprimé de cet appareil. Cette action est irréversible.',
      semAbrir:
        'Le journal qui ne s’ouvre pas sera supprimé de cet appareil. Cette action est irréversible. L’appli essaiera d’abord de l’ouvrir une dernière fois.',
      trocar: 'Supprimer et remplacer',
    },
    restaurada: {
      titulo: 'Copie restaurée',
      mensagem: 'Le contenu de la copie est maintenant sur cet appareil.',
    },
  },
  falhas: {
    'nao-e-copia': `Ce fichier n’est pas une copie de FocusFoxFun. Cherchez un fichier qui se termine par .focusfoxfun. ${NADA_MUDOU}`,
    incompleta: `Il manque une partie de ce fichier. S’il est arrivé par message ou par câble, envoyez-le de nouveau et réessayez. ${NADA_MUDOU}`,
    'mais-nova': `Cette copie a été créée par une version plus récente de FocusFoxFun. Mettez l’appli à jour et réessayez. ${NADA_MUDOU}`,
    'nao-abre': `Le mot de passe n’a pas ouvert cette copie. Vérifiez les majuscules, les espaces et les accents. Si le mot de passe est le bon, le fichier a peut-être été modifié. ${NADA_MUDOU}`,
    danificada: `Le contenu de cette copie est endommagé et elle ne peut pas être utilisée. Si vous en avez une autre, essayez-la. ${NADA_MUDOU}`,
    'nao-leu': `Impossible de lire la copie pour le moment. Réessayez. ${NADA_MUDOU}`,
    'nao-trocou': `Impossible de restaurer la copie pour le moment. Réessayez. ${NADA_MUDOU}`,
  },
}
