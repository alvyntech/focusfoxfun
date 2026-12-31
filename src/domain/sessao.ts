import type { Data } from './data'
import { DadosInvalidos } from './dados-invalidos'

export const BRINCADEIRAS_POR_SESSAO = 3

/** Uma sessão do histórico. Só tem as brincadeiras feitas, e sempre ao menos uma. */
export type Sessao = {
  id: string
  /** O dia em que começou, mesmo que tenha passado da meia-noite. */
  dia: Data
  /** Os ids das brincadeiras feitas, na ordem. */
  brincadeiras: string[]
}

export type SituacaoDaEtapa = 'a_fazer' | 'feita' | 'pulada'
export type Etapa = { brincadeira: string; situacao: SituacaoDaEtapa }

/** A sessão aberta, que volta de onde parou se o app fechar. */
export type SessaoEmAndamento = {
  dia: Data
  etapas: Etapa[]
  /** A posição da brincadeira da vez em `etapas`. */
  daVez: number
}

export function prepararBrincadeiras(ids: readonly string[]): readonly string[] {
  const diferentes = new Set(ids.filter((id) => id.trim() !== ''))
  if (ids.length !== BRINCADEIRAS_POR_SESSAO || diferentes.size !== ids.length) {
    throw new DadosInvalidos('brincadeiras')
  }
  return ids
}
