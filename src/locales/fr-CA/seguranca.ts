import type { Textos } from '..'

export const seguranca: Textos['seguranca'] = {
  titulo: 'Sécurité',
  regiao: {
    pergunta: 'Contacts d’aide',
    ajuda: 'La région ne change pas avec la langue.',
    opcoes: { ontario: 'Ontario, Canada', outro_lugar: 'Ailleurs' },
    semDiario: 'Le journal ne s’est pas ouvert. La région choisie ici ne sera pas enregistrée.',
    naoGuardou:
      'La région a changé pour l’instant, mais elle n’a pas pu être enregistrée. Elle pourrait revenir à la fermeture de l’appli.',
  },
  emOutroLugar: {
    titulo: 'Si vous êtes ailleurs',
    descricao:
      'Utilisez le numéro d’urgence de l’endroit où vous êtes. Pour les questions non urgentes, communiquez avec le service de santé local.',
  },
  contatos: {
    emergencia: {
      titulo: 'Urgence médicale',
      descricao: 'Par exemple : difficulté à respirer, perte de conscience ou confusion.',
    },
    saudeSemUrgencia: {
      titulo: 'Questions de santé · Santé811',
      descricao:
        'Pour les questions non urgentes. C’est gratuit, et une infirmière ou un infirmier répond de jour comme de nuit.',
    },
    desenvolvimento: {
      titulo: 'Développement de l’enfant',
      descricao:
        'Si le développement de votre enfant vous préoccupe, la page du gouvernement indique à qui parler en premier et quels services n’exigent pas d’aiguillage.',
    },
    crise: {
      titulo: 'Soutien en cas de crise · 9-8-8',
      descricao:
        'Si vous pensez au suicide ou si vous vous inquiétez pour quelqu’un. Appelez ou textez à toute heure, gratuitement, en français ou en anglais. Par téléphone, un interprète peut être disponible pour d’autres langues.',
    },
    saudeMental: {
      titulo: 'Santé mentale · ConnexOntario',
      descricao:
        'Information gratuite et confidentielle sur les services en santé mentale, alcool, drogues et jeu.',
    },
  },
  semInternet:
    'Cet écran fonctionne sans Internet. Pour appeler, l’appareil a besoin de réseau. Les pages officielles s’ouvrent dans le navigateur, en anglais, et existent aussi en français.',
  ligar: (numero) => `Appeler le ${numero}`,
  abrirPagina: 'Ouvrir la page officielle',
  dicas: {
    ligar: 'Ouvre l’application Téléphone.',
    abrirPagina: 'S’ouvre dans le navigateur et demande une connexion Internet.',
  },
  fonte: (fonte, data) => `Source : ${fonte}. Vérifiée le ${data}.`,
  naoLigou: 'L’appareil n’a pas ouvert l’appel. Composez ce numéro sur un téléphone :',
  naoAbriu: 'L’appareil n’a pas ouvert la page. Voici l’adresse :',
  quando: {
    titulo: 'Quand consulter',
    descricao:
      'Pour toute question sur la santé ou le développement de votre enfant, parlez à votre équipe de soins ou au pédiatre, même en attendant un service.',
  },
  oQueNaoFaz:
    'FocusFoxFun ne surveille pas les notes, ne fait ni dépistage ni diagnostic et n’alerte personne. Ce que vous voyez ici ne change pas selon ce que vous écrivez.',
}
