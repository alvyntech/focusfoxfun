import { banco as bancoEnCA } from './en-CA/banco'
import { privacidade as privacidadeEnCA } from './en-CA/privacidade'
import { banco } from './pt-BR/banco'
import { privacidade } from './pt-BR/privacidade'

const ptBR = { banco, privacidade }

export type Textos = typeof ptBR

// A #27 traz a troca de idioma e o fr-CA.
export const IDIOMAS = {
  'pt-BR': ptBR,
  'en-CA': { banco: bancoEnCA, privacidade: privacidadeEnCA },
} satisfies Record<string, Textos>

/** Os textos do idioma pedido, ou do mais próximo que o app já tem. */
export function textosDe(idioma: string): Textos {
  return /^pt\b/i.test(idioma) ? IDIOMAS['pt-BR'] : IDIOMAS['en-CA']
}
