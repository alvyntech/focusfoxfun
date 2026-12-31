export const juntos = {
  titulo: 'Juntos',
  semCompromisso: 'Sem compromisso. Vocês podem parar quando quiserem.',
  trio: 'Para esta sessão',
  selecionadas: (quantas: number) => `Selecionadas: ${quantas} de 3`,
  comecar: 'Começar agora',
  naoComecou: 'Não foi possível começar agora. Tente de novo.',
  outraCombinacao: 'Outra combinação',
  escolha: 'Escolha três brincadeiras',
  comoEscolher: 'Toque em uma escolha para liberar a vaga. A ordem dos toques define a sequência.',
  jaSaoTres: 'Já são três. Toque em uma escolhida para liberar a vaga.',
  naOrdem: (titulo: string, posicao: number) => `${titulo}, ${posicao} de 3`,
  aberta: {
    titulo: 'Vocês têm uma sessão aberta',
    descricao: 'Ela continua de onde parou.',
    retomar: 'Retomar a sessão',
  },
  segundaSessao: 'Vocês já fizeram uma sessão hoje. Tudo bem deixar para outro dia.',
}
