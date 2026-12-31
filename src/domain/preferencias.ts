import { DadosInvalidos } from './dados-invalidos'

/** Os idiomas que o app sabe guardar. Quais já podem ser escolhidos é outra decisão: src/locales/. */
export const IDIOMAS = ['pt-BR', 'en-CA', 'fr-CA'] as const
export type Idioma = (typeof IDIOMAS)[number]

export const TEMAS = ['sistema', 'claro', 'escuro'] as const
export type Tema = (typeof TEMAS)[number]

/** Só dá para pedir menos movimento que o aparelho, e nunca mais. */
export const MOVIMENTOS = ['sistema', 'reduzido'] as const
export type Movimento = (typeof MOVIMENTOS)[number]

/**
 * O que precisa valer antes de o banco abrir, como o idioma da tela que explica que ele não abriu.
 * Fica fora da cifra, por isso não diz nada da criança nem do diário.
 */
export type Preferencias = {
  /** Nulo segue o aparelho. */
  idioma: Idioma | null
  tema: Tema
  movimento: Movimento
  /** Aumenta a letra além do que o aparelho já pede. */
  textoMaior: boolean
}

export const PREFERENCIAS_PADRAO: Preferencias = {
  idioma: null,
  tema: 'sistema',
  movimento: 'sistema',
  textoMaior: false,
}

export function conferirIdioma(idioma: Idioma, campo: string): Idioma {
  if (!IDIOMAS.includes(idioma)) throw new DadosInvalidos(campo)
  return idioma
}

/** Aproveita o que der do que estava guardado. O que faltar ou não existir fica no padrão. */
export function preferenciasDe(guardado: unknown): Preferencias {
  const { idioma, tema, movimento, textoMaior } = Object(guardado) as Record<string, unknown>
  return {
    idioma: IDIOMAS.find((opcao) => opcao === idioma) ?? PREFERENCIAS_PADRAO.idioma,
    tema: TEMAS.find((opcao) => opcao === tema) ?? PREFERENCIAS_PADRAO.tema,
    movimento: MOVIMENTOS.find((opcao) => opcao === movimento) ?? PREFERENCIAS_PADRAO.movimento,
    textoMaior: textoMaior === true,
  }
}
