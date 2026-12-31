import { DadosInvalidos } from './dados-invalidos'
import { conferirIdioma, type Idioma } from './preferencias'

/** O lugar dos contatos de ajuda. Não depende do idioma. */
export const REGIOES = ['ontario', 'outro_lugar'] as const
export type Regiao = (typeof REGIOES)[number]

export type Ajustes = {
  regiao: Regiao
  /** O idioma do resumo para a consulta. Nulo segue o idioma do app. */
  idiomaDoDocumento: Idioma | null
  som: boolean
}

export const AJUSTES_PADRAO: Ajustes = { regiao: 'ontario', idiomaDoDocumento: null, som: false }

export function prepararAjustes({ regiao, idiomaDoDocumento, som }: Ajustes): Ajustes {
  if (!REGIOES.includes(regiao)) throw new DadosInvalidos('regiao')
  return {
    regiao,
    idiomaDoDocumento:
      idiomaDoDocumento === null ? null : conferirIdioma(idiomaDoDocumento, 'idiomaDoDocumento'),
    som,
  }
}
