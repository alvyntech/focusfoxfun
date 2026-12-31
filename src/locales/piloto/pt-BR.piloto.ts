/** Só o pacote do piloto leva estes textos. */
export const ptBR = {
  lembrete: {
    titulo: 'Mensagem da semana',
    /** Tudo o que aparece na notificação, também com a tela bloqueada. */
    aviso: 'FocusFoxFun: como foi a semana?',
    canal: 'Mensagem da semana',
    explicacao:
      'Este app faz parte de um piloto. Uma vez por semana, ele pode lembrar você de contar por e-mail como foi. O aviso diz só “FocusFoxFun: como foi a semana?”.',
    permissao:
      'Ao ligar, o aparelho pode perguntar se o FocusFoxFun pode mandar notificações. Você escolhe, e o resto do app funciona igual sem elas.',
    ligar: 'Lembrar uma vez por semana',
    duracao:
      'São quatro avisos, um a cada sete dias, por volta das 19 h. Depois o lembrete para sozinho.',
    recusou:
      'Tudo bem: o app não vai mandar avisos. Se mudar de ideia, libere as notificações do FocusFoxFun nos ajustes do aparelho e ligue de novo aqui.',
    falhou: 'Não foi possível mudar o lembrete agora. Tente de novo.',
    verMensagem: 'Ver a mensagem da semana',
  },
  mensagem: {
    titulo: 'Como foi a semana?',
    comoFunciona:
      'O botão abre o seu programa de e-mail com esta mensagem. Mude o que quiser. Ela só sai se você tocar em enviar, e o FocusFoxFun não guarda a sua resposta.',
    oQueVai: 'O que vai na mensagem',
    oQueNaoVai:
      'O apelido e o que está no diário não entram. Quem recebe vê o seu endereço de e-mail.',
    assunto: 'FocusFoxFun: como foi a semana?',
    semana: (de: string, ate: string) => `Semana: ${de} a ${ate}`,
    dias: (dias: number) => `Dias de uso: ${dias}`,
    sessoes: (sessoes: number) => `Sessões de Juntos: ${sessoes}`,
    comoFoi: 'Como foi?',
    abrir: 'Abrir no e-mail',
    dica: 'Abre o programa de e-mail do aparelho. Nada é enviado sozinho.',
    naoAbriu:
      'O aparelho não abriu um programa de e-mail. Se quiser, copie a mensagem acima e mande para este endereço:',
  },
}
