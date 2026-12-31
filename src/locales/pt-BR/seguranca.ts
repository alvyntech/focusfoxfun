/** Os números, os links e as datas ficam em src/domain/contatos.ts. */
export const seguranca = {
  titulo: 'Segurança',
  regiao: {
    pergunta: 'Contatos de ajuda',
    ajuda: 'A região não muda com o idioma.',
    opcoes: { ontario: 'Ontário, Canadá', outro_lugar: 'Outro lugar' },
    semDiario: 'O diário não abriu. A região que você escolher aqui não fica guardada.',
    naoGuardou:
      'A região mudou agora, mas não foi possível salvar. Ela pode voltar à anterior quando o app fechar.',
  },
  emOutroLugar: {
    titulo: 'Em outro lugar',
    descricao:
      'Use o número de emergência do lugar onde você está. Para dúvidas sem urgência, procure o serviço de saúde local.',
  },
  contatos: {
    emergencia: {
      titulo: 'Emergência médica',
      descricao: 'Por exemplo: dificuldade para respirar, perda de consciência ou confusão.',
    },
    saudeSemUrgencia: {
      titulo: 'Dúvidas de saúde · Health811',
      descricao:
        'Para dúvidas sem urgência. É grátis, e uma enfermeira ou um enfermeiro atende de dia e de noite.',
    },
    desenvolvimento: {
      titulo: 'Desenvolvimento infantil',
      descricao:
        'Se algo no desenvolvimento preocupa você, a página do governo diz com quem falar primeiro e quais serviços não pedem encaminhamento.',
    },
    crise: {
      titulo: 'Apoio em uma crise · 9-8-8',
      descricao:
        'Se você está pensando em suicídio ou se preocupa com alguém. Ligue ou mande mensagem de texto, a qualquer hora, de graça. Atende em inglês e francês. Por telefone, pode haver intérprete para outros idiomas.',
    },
    saudeMental: {
      titulo: 'Saúde mental · ConnexOntario',
      descricao:
        'Informação gratuita e confidencial sobre serviços para saúde mental, álcool, drogas e jogo.',
    },
  },
  semInternet:
    'Esta tela funciona sem internet. Para ligar, o aparelho precisa de sinal. As páginas oficiais abrem no navegador, em inglês, e também existem em francês.',
  ligar: (numero: string) => `Ligar para ${numero}`,
  abrirPagina: 'Abrir a página oficial',
  /** Para o leitor de tela. */
  dicas: {
    ligar: 'Abre o telefone do aparelho.',
    abrirPagina: 'Abre no navegador e precisa de internet.',
  },
  fonte: (fonte: string, data: string) => `Fonte: ${fonte}. Conferida em ${data}.`,
  naoLigou: 'O aparelho não abriu a ligação. Digite este número em um telefone:',
  naoAbriu: 'O aparelho não abriu a página. O endereço é este:',
  quando: {
    titulo: 'Quando procurar um profissional',
    descricao:
      'Se tiver dúvidas sobre a saúde ou o desenvolvimento da criança, fale com a equipe de saúde ou o pediatra. Não espere pelo fim da fila para tirar uma dúvida.',
  },
  oQueNaoFaz:
    'O FocusFoxFun não acompanha os registros, não faz triagem nem diagnóstico e não avisa ninguém. O que aparece nesta tela não muda com o que você escreve.',
}
