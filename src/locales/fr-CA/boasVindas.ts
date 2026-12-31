import type { Textos } from '..'

export const boasVindas: Textos['boasVindas'] = {
  inicio: {
    titulo: 'Un moment à vous.',
    descricao:
      'Des idées de jeux et un journal familial en attendant une évaluation ou des services.',
    comecar: 'Commencer',
  },
  quem: {
    titulo: 'Qui est avec vous?',
    descricao:
      'Le groupe d’âge détermine ce que l’appli affiche. Le surnom reste sur cet appareil.',
  },
  conforto: {
    titulo: 'À votre façon.',
    descricao: 'Le son est désactivé au départ. Vous pouvez tout modifier plus tard dans Réglages.',
    abrir: 'Ouvrir l’appli',
  },
  oQueNaoFaz:
    'L’appli ne surveille pas les notes, ne fait pas de dépistage ni de diagnostic et ne remplace pas la thérapie ou les soins médicaux.',
  semConta:
    'L’appli fonctionne sans compte ni connexion Internet. Ce que vous écrivez reste sur cet appareil.',
  passo: (atual, total) => `Étape ${atual} sur ${total}`,
}
