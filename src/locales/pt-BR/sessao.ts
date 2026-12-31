export const sessao = {
  titulo: 'Sessão',
  etapa: (posicao: number, total: number) => `Brincadeira ${posicao} de ${total}`,
  paraOAdulto: 'Para o adulto',
  pausar: 'Fazer uma pausa',
  pausada: 'Podemos esperar.',
  retomar: 'Retomar',
  encerrar: 'Encerrar a sessão',
  /** Ao lado da etapa, onde o nome inteiro não cabe. */
  encerrarCurto: 'Encerrar',
  pular: 'Pular brincadeira',
  proxima: 'Próxima brincadeira',
  terminamos: 'Terminamos',
  naoGuardou: 'Não foi possível salvar agora. A brincadeira continua aberta. Tente de novo.',
  indisponivel: 'Esta brincadeira não está disponível agora. Vocês podem pular ou encerrar.',
  fim: {
    titulo: 'Agora, longe da tela',
    descricao: 'A sessão acabou. Pode guardar o aparelho.',
    ideia: 'Uma ideia para depois',
    opcional: 'É opcional, para quando vocês quiserem.',
    voltar: 'Voltar ao início',
  },
}
