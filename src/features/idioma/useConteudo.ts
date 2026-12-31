import { listarBrincadeiras, listarMicroaulas } from '@/conteudo'
import type { FaixaEtaria } from '@/domain/faixa-etaria'
import { useIdioma } from './useIdioma'

/** As brincadeiras da faixa no idioma atual. Guarde o `id`, e não o item: o texto muda com o idioma. */
export const useBrincadeiras = (faixa: FaixaEtaria) => listarBrincadeiras(faixa, useIdioma().idioma)

/** As microaulas da faixa no idioma atual. Guarde o `id`, e não o item. */
export const useMicroaulas = (faixa: FaixaEtaria) => listarMicroaulas(faixa, useIdioma().idioma)
