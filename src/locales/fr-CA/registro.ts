import type { Textos } from '..'

export const registro: Textos['registro'] = {
  titulo: 'Ajouter une note',
  dia: 'Date',
  hora: 'Heure',
  escolherDia: 'Choisir la date',
  escolherHora: 'Choisir l’heure',
  usar: 'Utiliser',
  dicaDoMomento: 'Ouvre le choix',
  noFuturo:
    'Ce moment n’est pas encore arrivé. Choisissez une date et une heure jusqu’à maintenant.',
  observacao: 'Note (facultative)',
  exemploDaObservacao: 'Que s’est-il passé?',
  ajuda: 'Choisissez les détails. Seules la date et l’heure sont requises.',
  guardado: 'Note enregistrée.',
  apagado: 'Note supprimée.',
  temas: {
    sono: 'Sommeil',
    alimentacao: 'Repas',
    banheiro: 'Toilette',
    momento_dificil: 'Moment difficile',
    momento_bom: 'Beau moment',
  },
  grupos: {
    sono: { como: 'Déroulement' },
    alimentacao: { refeicao: 'Repas', como: 'Déroulement' },
    banheiro: { oQue: 'Quoi', onde: 'Où' },
    momento_dificil: { duracao: 'Durée', contexto: 'Contexte' },
    momento_bom: { contexto: 'Contexte' },
  },
  detalhes: {
    sono: {
      como: {
        pegou_no_sono: 'Endormissement',
        dormiu_a_noite_toda: 'Nuit complète',
        acordou: 'Réveil',
      },
    },
    alimentacao: {
      refeicao: {
        cafe_da_manha: 'Déjeuner',
        almoco: 'Dîner',
        lanche: 'Collation',
        jantar: 'Souper',
      },
      como: {
        olhou: 'A regardé',
        tocou: 'A touché',
        provou: 'A goûté',
        recusou: 'A refusé',
      },
    },
    banheiro: {
      oQue: {
        xixi: 'Pipi',
        coco: 'Caca',
      },
      onde: {
        fralda: 'Couche',
        penico: 'Petit pot',
        vaso: 'Toilette',
        escape: 'Accident',
      },
    },
    momento_dificil: {
      duracao: {
        menos_de_5_min: 'Moins de 5 min',
        de_5_a_15_min: '5 à 15 min',
        mais_de_15_min: 'Plus de 15 min',
      },
      contexto: {
        mudanca_de_plano: 'Changement',
        barulho: 'Bruit',
        espera: 'Attente',
        outro: 'Autre',
      },
    },
    momento_bom: {
      contexto: {
        brincadeira: 'Jeu',
        comunicacao: 'Communication',
        rotina: 'Routine',
        outro: 'Autre',
      },
    },
  },
}
