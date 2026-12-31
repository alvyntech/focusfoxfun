/** O resumo impresso. Use o idioma do documento, que pode não ser o do app. */
export const documento = {
  titulo: 'Resumo para a consulta',
  perguntas: 'Perguntas da família',
  semPerguntas: 'Nenhuma pergunta registrada.',
  contagens: 'Registros por tema',
  contagem: (tema: string, quantos: number) => `${tema}: ${quantos}`,
  registros: 'Observações em ordem de data',
  semRegistros: 'Nenhum registro no período.',
  outrosItens: (quantos: number) =>
    quantos === 1 ? '+ 1 item no texto completo.' : `+ ${quantos} itens no texto completo.`,
  selecao: 'Esta página traz uma seleção. A família tem o texto completo.',
  origem: 'Anotações da família. Sem avaliação clínica.',
  /** O nome do arquivo. Sem o apelido, porque fica à vista de quem recebe. */
  arquivo: 'resumo-para-a-consulta',
}
