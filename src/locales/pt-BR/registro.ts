/** As chaves de `temas` e `detalhes` são os códigos de src/domain/registro.ts. */
export const registro = {
  titulo: 'Anotar no diário',
  editar: 'Editar registro',
  dia: 'Data',
  hora: 'Hora',
  escolherDia: 'Escolher a data',
  escolherHora: 'Escolher a hora',
  usar: 'Usar',
  dicaDoMomento: 'Abre a escolha',
  noFuturo: 'Este momento ainda não chegou. Escolha uma data e uma hora até agora.',
  observacao: 'Observação (opcional)',
  exemploDaObservacao: 'O que aconteceu?',
  ajuda: 'Escolha o que quiser. Apenas a data e a hora são necessárias.',
  guardado: 'Registro salvo.',
  atualizado: 'Registro atualizado.',
  apagado: 'Registro apagado.',
  apagar: 'Apagar registro',
  confirmar: 'Apagar este registro?',
  semVolta: 'Ele sai do diário e do resumo, e não dá para desfazer.',
  ausente: 'Este registro não está mais no diário.',
  temas: {
    sono: 'Sono',
    alimentacao: 'Alimentação',
    banheiro: 'Banheiro',
    momento_dificil: 'Momento difícil',
    momento_bom: 'Momento bom',
  },
  /** O nome de cada grupo de `detalhes`. */
  grupos: {
    sono: { como: 'Como foi' },
    alimentacao: { refeicao: 'Refeição', como: 'Como foi' },
    banheiro: { oQue: 'O que foi', onde: 'Onde' },
    momento_dificil: { duracao: 'Quanto durou', contexto: 'Contexto' },
    momento_bom: { contexto: 'Contexto' },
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
