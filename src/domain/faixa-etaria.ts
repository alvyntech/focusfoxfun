export const FAIXAS_ETARIAS = ['abaixo_de_2', '2_a_3', '4_a_5'] as const

export type FaixaEtaria = (typeof FAIXAS_ETARIAS)[number]
