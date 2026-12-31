import type { IdiomaLiberado } from '@/domain/conteudo'
import { enCA } from './en-CA'
import { ptBR } from './pt-BR'

/** O português define as chaves. Outro idioma que esqueça uma delas não compila. */
export type Textos = typeof ptBR

/** Só os idiomas liberados. O francês está em fr-CA/ e entra aqui depois da revisão nativa. */
export const IDIOMAS = { 'pt-BR': ptBR, 'en-CA': enCA } satisfies Record<IdiomaLiberado, Textos>

/** O nome de cada idioma nele mesmo, para quem não lê o idioma atual conseguir achar o seu. */
export const NOMES_DOS_IDIOMAS: Record<IdiomaLiberado, string> = {
  'pt-BR': 'Português (Brasil)',
  'en-CA': 'English (Canada)',
}
