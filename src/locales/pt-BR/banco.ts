import type { FalhaAoAbrir } from '@/data/banco/abertura'

type TextoDaFalha = { titulo: string; paragrafos: string[] }

const NAO_APAGOU = 'Esta falha não apagou nada.'

const falhas: Record<FalhaAoAbrir, TextoDaFalha> = {
  'cofre-indisponivel': {
    titulo: 'Não foi possível ler a chave do diário',
    paragrafos: [
      'O diário é protegido por uma chave guardada no cofre do aparelho, e o cofre não respondeu agora.',
      NAO_APAGOU,
      'Desbloqueie o aparelho e tente de novo. Se continuar, reinicie o aparelho.',
    ],
  },
  'chave-ausente': {
    titulo: 'O diário está aqui, mas sem a chave',
    paragrafos: [
      'A chave que abre o diário fica só no aparelho em que ele foi criado. Ela pode faltar depois de restaurar um backup ou trocar de aparelho.',
      NAO_APAGOU,
      'Se você ainda tem o aparelho antigo, o diário continua abrindo por lá.',
    ],
  },
  'banco-ilegivel': {
    titulo: 'Não foi possível abrir o diário',
    paragrafos: [
      'O app não conseguiu abrir ou criar o arquivo do diário neste aparelho.',
      NAO_APAGOU,
      'Veja se há espaço livre no aparelho. Depois feche o app, abra de novo e tente outra vez.',
    ],
  },
  'nao-atualizou': {
    titulo: 'Não foi possível preparar o diário',
    paragrafos: [
      'O diário abriu, mas o app não conseguiu prepará-lo para esta versão. O que está nele não mudou.',
      'Veja se há espaço livre no aparelho e tente de novo. Se continuar, instale a versão mais recente do Pipali.',
    ],
  },
  'banco-mais-novo': {
    titulo: 'O diário precisa da versão mais nova do app',
    paragrafos: [
      'Este diário foi guardado por uma versão mais nova do Pipali, e esta não sabe ler tudo o que está nele.',
      NAO_APAGOU,
      'Instale a versão mais recente do Pipali para abrir o diário.',
    ],
  },
  'arquivo-legivel': {
    titulo: 'O arquivo do diário está sem proteção',
    paragrafos: [
      'O app encontrou neste aparelho um arquivo do diário que não está cifrado. Por isso, não vai abrir esse arquivo nem guardar nada nele.',
      NAO_APAGOU,
    ],
  },
  'sem-cifra': {
    titulo: 'Esta versão do app não protege o diário',
    paragrafos: [
      'O app não conseguiu confirmar que o diário fica cifrado. Por isso, não vai guardar nada.',
      NAO_APAGOU,
      'Instale a versão mais recente do Pipali.',
    ],
  },
}

export const banco = { tentarDeNovo: 'Tentar de novo', tentando: 'Tentando…', falhas }
