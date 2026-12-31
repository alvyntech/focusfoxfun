import type { Textos } from '..'

export const seguranca: Textos['seguranca'] = {
  titulo: 'Safety',
  regiao: {
    pergunta: 'Help contacts',
    ajuda: 'The region does not change with the language.',
    opcoes: { ontario: 'Ontario, Canada', outro_lugar: 'Somewhere else' },
    semDiario: 'The journal didn’t open. The region you choose here won’t be saved.',
    naoGuardou:
      'The region changed for now, but we couldn’t save it. It may go back when the app closes.',
  },
  emOutroLugar: {
    titulo: 'Somewhere else',
    descricao:
      'Use the emergency number for where you are. For non-urgent questions, contact your local health service.',
  },
  contatos: {
    emergencia: {
      titulo: 'Medical emergency',
      descricao: 'For example: trouble breathing, loss of consciousness or confusion.',
    },
    saudeSemUrgencia: {
      titulo: 'Health questions · Health811',
      descricao:
        'For non-urgent questions. It’s free, and a registered nurse answers day or night.',
    },
    desenvolvimento: {
      titulo: 'Early child development',
      descricao:
        'If something about your child’s development worries you, the government page lists who to talk to first and which services don’t need a referral.',
    },
    crise: {
      titulo: 'Support in a crisis · 9-8-8',
      descricao:
        'If you are thinking about suicide or worried about someone. Call or text any time, for free, in English or French. By phone, an interpreter may be available for other languages.',
    },
    saudeMental: {
      titulo: 'Mental health · ConnexOntario',
      descricao:
        'Free, confidential information about services for mental health, alcohol, drugs and gambling.',
    },
  },
  semInternet:
    'This screen works without internet. To call, your device needs a signal. Official pages open in your browser, in English, and are also available in French.',
  ligar: (numero) => `Call ${numero}`,
  abrirPagina: 'Open the official page',
  dicas: {
    ligar: 'Opens your phone app.',
    abrirPagina: 'Opens in your browser and needs internet.',
  },
  fonte: (fonte, data) => `Source: ${fonte}. Checked ${data}.`,
  naoLigou: 'Your device didn’t open the call. Dial this number on a phone:',
  naoAbriu: 'Your device didn’t open the page. This is the address:',
  quando: {
    titulo: 'When to seek professional help',
    descricao:
      'If you have questions about your child’s health or development, talk to a health care provider or paediatrician. You can ask while you wait for a service.',
  },
  oQueNaoFaz:
    'FocusFoxFun does not monitor entries, screen, diagnose or alert anyone. What you see here does not change with what you write.',
}
