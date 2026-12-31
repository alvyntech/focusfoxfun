import { createContext, use } from 'react'
import { useWindowDimensions } from 'react-native'

import { aumentoDoApp, estiloDaLetra, TEXTO, type VarianteDeTexto } from './tokens'

/** `true` quando a pessoa pediu “Texto maior” no FocusFoxFun. */
export const TextoMaior = createContext(false)

/** A partir daqui, o que fica lado a lado passa a ficar um embaixo do outro. */
const LETRA_GRANDE = 1.5

/**
 * O tamanho da letra. O pedido do app se soma ao do aparelho, que o React Native já aplica sozinho aos
 * textos. Use no lugar do `fontScale` de `useWindowDimensions()`, que só conhece o do aparelho.
 */
export function useLetra() {
  const doAparelho = useWindowDimensions().fontScale
  const maior = use(TextoMaior)
  const escala = doAparelho * (maior ? aumentoDoApp(TEXTO.corpo.fontSize) : 1)

  return {
    /** Quantas vezes a letra está maior que a normal, com os dois pedidos. */
    escala,
    /** Mude o arranjo: um ícone ao lado do texto deixaria pouco espaço, e as palavras se partiriam. */
    grande: escala >= LETRA_GRANDE,
    estiloDe: (variante: VarianteDeTexto) => estiloDaLetra(variante, maior, doAparelho),
  }
}
