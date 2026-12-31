import type { StyleProp, TextStyle } from 'react-native'

import { Texto } from './Texto'
import type { VarianteDeTexto } from './tokens'

type Props = { nome: string; variante?: VarianteDeTexto; estilo?: StyleProp<TextStyle> }

/**
 * O nome do app. Com letra grande ele não cabe em uma linha, e o espaço sem largura deixa a quebra cair
 * entre as palavras: Focus, Fox, Fun. O leitor de tela ouve o nome sem esses espaços.
 */
export const Marca = ({ nome, variante = 'marca', estilo }: Props) => (
  <Texto variante={variante} rotulo={nome} estilo={estilo}>
    {nome.replace(/(?<=[a-z])(?=[A-Z])/g, '\u200b')}
  </Texto>
)
