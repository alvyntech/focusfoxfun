import type { IdiomaLiberado } from '@/domain/conteudo'
import { enCA } from './en-CA.piloto'
import { ptBR } from './pt-BR.piloto'

export type TextosDoPiloto = typeof ptBR

/** Os textos que só o piloto usa. Ficam fora de `Textos` para não irem no pacote público. */
export const TEXTOS_DO_PILOTO = { 'pt-BR': ptBR, 'en-CA': enCA } satisfies Record<
  IdiomaLiberado,
  TextosDoPiloto
>
