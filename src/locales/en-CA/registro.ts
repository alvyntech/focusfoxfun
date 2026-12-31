import type { Textos } from '..'

export const registro: Textos['registro'] = {
  titulo: 'Add an entry',
  editar: 'Edit entry',
  dia: 'Date',
  hora: 'Time',
  escolherDia: 'Choose the date',
  escolherHora: 'Choose the time',
  usar: 'Use',
  dicaDoMomento: 'Opens the picker',
  noFuturo: 'This moment hasn’t happened yet. Choose a date and time up to now.',
  observacao: 'Note (optional)',
  exemploDaObservacao: 'What happened?',
  ajuda: 'Choose what to share. Only the date and time are required.',
  guardado: 'Entry saved.',
  atualizado: 'Entry updated.',
  apagado: 'Entry deleted.',
  apagar: 'Delete entry',
  confirmar: 'Delete this entry?',
  semVolta: 'It will be removed from the journal and the summary, and this can’t be undone.',
  ausente: 'This entry is no longer in the journal.',
  temas: {
    sono: 'Sleep',
    alimentacao: 'Eating',
    banheiro: 'Toileting',
    momento_dificil: 'Tough moment',
    momento_bom: 'Good moment',
  },
  grupos: {
    sono: { como: 'How it went' },
    alimentacao: { refeicao: 'Meal', como: 'How it went' },
    banheiro: { oQue: 'What it was', onde: 'Where' },
    momento_dificil: { duracao: 'How long it lasted', contexto: 'Context' },
    momento_bom: { contexto: 'Context' },
  },
  detalhes: {
    sono: {
      como: {
        pegou_no_sono: 'Fell asleep',
        dormiu_a_noite_toda: 'Slept through the night',
        acordou: 'Woke up',
      },
    },
    alimentacao: {
      refeicao: {
        cafe_da_manha: 'Breakfast',
        almoco: 'Lunch',
        lanche: 'Snack',
        jantar: 'Dinner',
      },
      como: {
        olhou: 'Looked',
        tocou: 'Touched',
        provou: 'Tasted',
        recusou: 'Declined',
      },
    },
    banheiro: {
      oQue: {
        xixi: 'Pee',
        coco: 'Poop',
      },
      onde: {
        fralda: 'Diaper',
        penico: 'Potty',
        vaso: 'Toilet',
        escape: 'Accident',
      },
    },
    momento_dificil: {
      duracao: {
        menos_de_5_min: 'Under 5 min',
        de_5_a_15_min: '5 to 15 min',
        mais_de_15_min: 'Over 15 min',
      },
      contexto: {
        mudanca_de_plano: 'Change of plans',
        barulho: 'Noise',
        espera: 'Waiting',
        outro: 'Other',
      },
    },
    momento_bom: {
      contexto: {
        brincadeira: 'Play',
        comunicacao: 'Communication',
        rotina: 'Routine',
        outro: 'Other',
      },
    },
  },
}
