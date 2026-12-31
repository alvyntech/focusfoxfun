import { textoObrigatorio } from './texto'

export const TAMANHO_DA_PERGUNTA = 300

/** Fica na lista até a família apagar. Não existe pergunta “respondida”. */
export type Pergunta = { id: string; texto: string }

export const prepararPergunta = (texto: string): string =>
  textoObrigatorio(texto, 'pergunta', TAMANHO_DA_PERGUNTA)
