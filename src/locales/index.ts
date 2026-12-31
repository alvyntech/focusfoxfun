import { privacidade as privacidadeEnCA } from './en-CA/privacidade'
import { privacidade } from './pt-BR/privacidade'

const ptBR = { privacidade }

export type Textos = typeof ptBR

// A #27 traz a troca de idioma e o fr-CA.
export const IDIOMAS = {
  'pt-BR': ptBR,
  'en-CA': { privacidade: privacidadeEnCA },
} satisfies Record<string, Textos>
