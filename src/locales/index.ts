import { enCA } from './en-CA'
import { ptBR } from './pt-BR'

/** O português define as chaves. Outro idioma que esqueça uma delas não compila. */
export type Textos = typeof ptBR

// A #27 traz a troca de idioma e o fr-CA.
export const IDIOMAS = { 'pt-BR': ptBR, 'en-CA': enCA } satisfies Record<string, Textos>

/** Os textos do idioma pedido, ou do mais próximo que o app já tem. */
export function textosDe(idioma: string): Textos {
  return /^pt\b/i.test(idioma) ? IDIOMAS['pt-BR'] : IDIOMAS['en-CA']
}
