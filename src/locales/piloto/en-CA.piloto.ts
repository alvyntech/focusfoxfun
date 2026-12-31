import type { TextosDoPiloto } from './index.piloto'

export const enCA: TextosDoPiloto = {
  lembrete: {
    titulo: 'Weekly message',
    aviso: 'FocusFoxFun: how was your week?',
    canal: 'Weekly message',
    explicacao:
      'This app is part of a pilot. Once a week, it can remind you to tell us by email how it went. The notification only says “FocusFoxFun: how was your week?”.',
    permissao:
      'When you turn this on, your device may ask if FocusFoxFun can send notifications. It’s your choice, and the rest of the app works the same without them.',
    ligar: 'Remind me once a week',
    duracao: 'Four reminders, one every seven days, around 7 p.m. Then they stop on their own.',
    recusou:
      'That’s fine: the app won’t send reminders. If you change your mind, allow notifications for FocusFoxFun in your device settings and turn this on again.',
    falhou: 'The reminder couldn’t be changed right now. Please try again.',
    verMensagem: 'See this week’s message',
  },
  mensagem: {
    titulo: 'How was your week?',
    comoFunciona:
      'The button opens your email app with this message. Change anything you like. It’s only sent if you tap send, and FocusFoxFun doesn’t keep your answer.',
    oQueVai: 'What’s in the message',
    oQueNaoVai:
      'The nickname and what’s in the journal are not included. The person who receives it will see your email address.',
    assunto: 'FocusFoxFun: how was your week?',
    semana: (de, ate) => `Week: ${de} to ${ate}`,
    dias: (dias) => `Days used: ${dias}`,
    sessoes: (sessoes) => `Together sessions: ${sessoes}`,
    comoFoi: 'How did it go?',
    abrir: 'Open in email',
    dica: 'Opens your device’s email app. Nothing is sent on its own.',
    naoAbriu:
      'Your device didn’t open an email app. If you like, copy the message above and send it to this address:',
  },
}
