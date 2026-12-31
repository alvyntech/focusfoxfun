import type { FalhaDaCopia } from '@/domain/copia'

const NADA_MUDOU = 'Nada mudou neste aparelho.'

const falhas: Record<FalhaDaCopia | 'nao-leu' | 'nao-trocou', string> = {
  'nao-e-copia': `Este arquivo não é uma cópia do FocusFoxFun. Procure um que termine em .focusfoxfun. ${NADA_MUDOU}`,
  incompleta: `Falta uma parte deste arquivo. Se ele veio por mensagem ou por cabo, envie de novo e tente outra vez. ${NADA_MUDOU}`,
  'mais-nova': `Esta cópia foi feita por uma versão mais nova do FocusFoxFun. Atualize o app e tente de novo. ${NADA_MUDOU}`,
  'nao-abre': `A senha não abriu esta cópia. Confira maiúsculas, espaços e acentos. Se a senha for essa mesma, o arquivo pode ter sido alterado. ${NADA_MUDOU}`,
  danificada: `O conteúdo desta cópia está danificado, e ela não pode ser usada. Se você tiver outra, tente com ela. ${NADA_MUDOU}`,
  'nao-leu': `Não foi possível ler a cópia agora. Tente de novo. ${NADA_MUDOU}`,
  'nao-trocou': `Não foi possível trazer a cópia agora. Tente de novo. ${NADA_MUDOU}`,
}

export const copia = {
  secao: 'Cópia cifrada',
  descricao:
    'O que você escreve fica só neste aparelho. Uma cópia protegida por senha é o único jeito de levar tudo para outro aparelho ou de recuperar o que se perdeu.',
  abrirGuardar: 'Guardar uma cópia',
  abrirTrazer: 'Trazer uma cópia',
  jaTenho: 'Já tenho uma cópia',
  mostrarSenha: 'Mostrar a senha',
  esconderSenha: 'Esconder a senha',
  guardar: {
    titulo: 'Guardar uma cópia',
    descricao:
      'A cópia é um arquivo com o perfil, os registros, as perguntas, as sessões e as microaulas lidas, como estão agora. Sem a senha, ninguém lê o que está nele.',
    semRecuperacao:
      'A senha não pode ser recuperada, nem por nós. Sem ela, a cópia não abre. Anote em um lugar seguro.',
    foraDoAparelho:
      'Guarde o arquivo fora deste aparelho. Se o aparelho se perder ou o app for apagado, só a cópia traz tudo de volta.',
    senha: 'Crie uma senha para a cópia',
    ajudaDaSenha:
      'Pelo menos 10 caracteres. Três ou quatro palavras que só você juntaria funcionam bem.',
    repetir: 'Escreva a senha de novo',
    senhaCurta: 'Use pelo menos 10 caracteres.',
    senhaDiferente: 'As duas senhas estão diferentes.',
    criar: 'Criar a cópia',
    criando: 'Protegendo a cópia…',
    naoCriou: 'Não foi possível criar a cópia agora. Nada mudou no app. Tente de novo.',
    pronta: 'A cópia está pronta',
    salva: 'A cópia está na pasta escolhida',
    ondeGuardar:
      'Escolha onde guardar o arquivo. Sem isso, a cópia se perde quando você sair desta tela.',
    salvarEmPasta: 'Salvar em uma pasta',
    compartilhar: 'Compartilhar',
    compartilharOuSalvar: 'Compartilhar ou salvar',
    naoEntregou: 'Não foi possível guardar o arquivo aí. Tente de novo ou escolha outro lugar.',
  },
  trazer: {
    titulo: 'Trazer uma cópia',
    descricao:
      'Escolha o arquivo .focusfoxfun que você guardou. Antes de mudar qualquer coisa, o app mostra o que está nele.',
    escolher: 'Escolher o arquivo',
    escolherOutro: 'Escolher outro arquivo',
    senha: 'Senha da cópia',
    ajudaDaSenha: 'A senha criada junto com esta cópia.',
    abrir: 'Abrir a cópia',
    abrindo: 'Conferindo a cópia…',
    conferir: 'Confira a cópia',
    feitaEm: (dia: string) => `Feita em ${dia}`,
    registros: (n: number) => (n === 1 ? '1 registro no diário' : `${n} registros no diário`),
    perguntas: (n: number) => (n === 1 ? '1 pergunta da família' : `${n} perguntas da família`),
    sessoes: (n: number) => (n === 1 ? '1 sessão de Juntos' : `${n} sessões de Juntos`),
    microaulas: (n: number) => (n === 1 ? '1 microaula lida' : `${n} microaulas lidas`),
    nesteAparelho: 'Neste aparelho',
    vaiSair: 'Isto sai para dar lugar ao que está na cópia. Os dois não se juntam.',
    naoAbre: 'Um diário que o app não consegue abrir.',
    vaiSairSemAbrir:
      'Ele sai para dar lugar à cópia, e o que só estava nele se perde. Saem também os arquivos temporários do app e os ajustes, como o idioma e o tema.',
    preferencias:
      'O idioma do app, o tema, as animações e o tamanho do texto continuam como estão neste aparelho.',
    trocar: 'Trocar pelo que está na cópia',
    trocando: 'Trazendo a cópia…',
    restaurar: 'Usar esta cópia',
    manter: 'Manter o que está aqui',
    confirmar: {
      titulo: 'Trocar tudo pela cópia?',
      mensagem:
        'O que está guardado agora no app vai ser apagado deste aparelho, e não dá para desfazer.',
      semAbrir:
        'O diário que não abre vai ser apagado deste aparelho, e não dá para desfazer. Antes, o app tenta abrir mais uma vez.',
      trocar: 'Apagar e trocar',
    },
    restaurada: {
      titulo: 'Cópia restaurada',
      mensagem: 'O que estava na cópia já está neste aparelho.',
    },
  },
  falhas,
}
