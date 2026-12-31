import type { LucideIcon } from 'lucide-react-native'

import type { Cor } from './tokens'
import { useCores } from './useCores'
import { useLetra } from './useLetra'

type Props = {
  /** Importe de `lucide-react-native/icons/<nome>`, para não levar os outros ícones ao app. */
  desenho: LucideIcon
  cor?: Cor
  tamanho?: number
}

/** Acompanha o tamanho da letra, até o dobro. É decorativo: o texto ao lado diz o mesmo. */
export function Icone({ desenho: Desenho, cor = 'texto', tamanho = 20 }: Props) {
  const cores = useCores()
  const { escala } = useLetra()

  return <Desenho color={cores[cor]} size={tamanho * Math.min(Math.max(escala, 1), 2)} />
}
