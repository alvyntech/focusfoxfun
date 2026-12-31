/** As chaves de `temas` e `detalhes` são os códigos de src/domain/registro.ts. */
export const registro = {
  titulo: 'Anotar no diário',
  dia: 'Data',
  hora: 'Hora',
  observacao: 'Observação (opcional)',
  exemploDaObservacao: 'O que aconteceu?',
  ajuda: 'Escolha o que quiser. Apenas a data e a hora são necessárias.',
  guardado: 'Registro salvo.',
  apagado: 'Registro apagado.',
  temas: {
    sono: 'Sono',
    alimentacao: 'Alimentação',
    banheiro: 'Banheiro',
    momento_dificil: 'Momento difícil',
    momento_bom: 'Momento bom',
  },
  detalhes: {
    sono: {
      como: {
        pegou_no_sono: 'Pegou no sono',
        dormiu_a_noite_toda: 'Dormiu a noite toda',
        acordou: 'Acordou',
      },
    },
    alimentacao: {
      refeicao: {
        cafe_da_manha: 'Café da manhã',
        almoco: 'Almoço',
        lanche: 'Lanche',
        jantar: 'Jantar',
      },
      como: {
        olhou: 'Olhou',
        tocou: 'Tocou',
        provou: 'Provou',
        recusou: 'Recusou',
      },
    },
    banheiro: {
      oQue: {
        xixi: 'Xixi',
        coco: 'Cocô',
      },
      onde: {
        fralda: 'Fralda',
        penico: 'Penico',
        vaso: 'Vaso',
        escape: 'Escape',
      },
    },
    momento_dificil: {
      duracao: {
        menos_de_5_min: 'Menos de 5 min',
        de_5_a_15_min: '5 a 15 min',
        mais_de_15_min: 'Mais de 15 min',
      },
      contexto: {
        mudanca_de_plano: 'Mudança de plano',
        barulho: 'Barulho',
        espera: 'Espera',
        outro: 'Outro',
      },
    },
    momento_bom: {
      contexto: {
        brincadeira: 'Brincadeira',
        comunicacao: 'Comunicação',
        rotina: 'Rotina',
        outro: 'Outro',
      },
    },
  },
}
