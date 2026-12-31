import { DadosInvalidos } from './dados-invalidos'
import { FAIXAS_ETARIAS, type FaixaEtaria } from './faixa-etaria'
import { textoOuNulo } from './texto'

export const TAMANHO_DO_APELIDO = 18

/** Só o que o app precisa para escolher o que mostrar. Nome completo e nascimento não entram. */
export type Perfil = {
  apelido: string | null
  faixa: FaixaEtaria
}

export function prepararPerfil({ apelido, faixa }: Perfil): Perfil {
  if (!FAIXAS_ETARIAS.includes(faixa)) throw new DadosInvalidos('faixa')
  return { apelido: textoOuNulo(apelido, 'apelido', TAMANHO_DO_APELIDO), faixa }
}

/** Abaixo de 2 anos, só o adulto usa o app. */
export const temJuntos = (faixa: FaixaEtaria): boolean => faixa !== 'abaixo_de_2'
