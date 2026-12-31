import type { TextosDoPiloto } from './index.piloto'

export const frCA: TextosDoPiloto = {
  lembrete: {
    titulo: 'Message de la semaine',
    aviso: 'FocusFoxFun : comment s’est passée la semaine?',
    canal: 'Message de la semaine',
    explicacao:
      'Cette appli fait partie d’un projet pilote. Une fois par semaine, elle peut vous rappeler de nous dire par courriel comment ça s’est passé. L’avis dit seulement « FocusFoxFun : comment s’est passée la semaine? ».',
    permissao:
      'À l’activation, l’appareil peut demander si FocusFoxFun peut envoyer des notifications. C’est votre choix, et le reste de l’appli fonctionne de la même façon sans elles.',
    ligar: 'Me le rappeler une fois par semaine',
    duracao:
      'Quatre rappels, un tous les sept jours, vers 19 h. Ensuite, ils s’arrêtent d’eux-mêmes.',
    recusou:
      'C’est correct : l’appli n’enverra pas de rappels. Si vous changez d’idée, autorisez les notifications de FocusFoxFun dans les réglages de l’appareil et réactivez le rappel ici.',
    falhou: 'Impossible de modifier le rappel pour le moment. Réessayez.',
    verMensagem: 'Voir le message de la semaine',
  },
  mensagem: {
    titulo: 'Et la semaine?',
    comoFunciona:
      'Le bouton ouvre votre appli de courriel avec ce message. Modifiez ce que vous voulez. Il part seulement si vous touchez Envoyer, et FocusFoxFun ne garde pas votre réponse.',
    oQueVai: 'Ce que contient le message',
    oQueNaoVai:
      'Le surnom et le contenu du journal n’y sont pas. La personne qui le reçoit voit votre adresse courriel.',
    assunto: 'FocusFoxFun : comment s’est passée la semaine?',
    semana: (de, ate) => `Semaine : du ${de} au ${ate}`,
    dias: (dias) => `Jours d’utilisation : ${dias}`,
    sessoes: (sessoes) => `Séances Ensemble : ${sessoes}`,
    comoFoi: 'Comment ça s’est passé?',
    abrir: 'Ouvrir dans le courriel',
    dica: 'Ouvre l’appli de courriel de l’appareil. Rien n’est envoyé automatiquement.',
    naoAbriu:
      'L’appareil n’a pas ouvert d’appli de courriel. Si vous voulez, copiez le message ci-dessus et envoyez-le à cette adresse :',
  },
}
