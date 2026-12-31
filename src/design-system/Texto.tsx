import type { ReactNode } from 'react'
import { Text, type StyleProp, type TextStyle } from 'react-native'

import type { Cor, VarianteDeTexto } from './tokens'
import { useCores } from './useCores'
import { useLetra } from './useLetra'

type Props = {
  children: ReactNode
  variante?: VarianteDeTexto
  cor?: Cor
  /** Anunciado como título pelo leitor de tela. */
  cabecalho?: boolean
  estilo?: StyleProp<TextStyle>
  /** Para o Android ligar este texto ao campo que ele nomeia. */
  id?: string
  /** Para a pessoa copiar, como um telefone ou um endereço. */
  selecionavel?: boolean
}

export function Texto({
  children,
  variante = 'corpo',
  cor = 'texto',
  cabecalho = false,
  estilo,
  id,
  selecionavel,
}: Props) {
  const cores = useCores()
  const letra = useLetra()

  return (
    <Text
      nativeID={id}
      selectable={selecionavel}
      accessibilityRole={cabecalho ? 'header' : undefined}
      style={[letra.estiloDe(variante), { color: cores[cor] }, estilo]}
    >
      {children}
    </Text>
  )
}
