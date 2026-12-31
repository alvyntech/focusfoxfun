import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Defs, LinearGradient, Rect, Stop, Svg } from 'react-native-svg'

import { RAIO } from '../tokens'
import { useCores } from '../useCores'

/** O quadro de céu atrás do `Cenario`. Em cima dele, use `texto`, `textoSobreCeu` ou `destaque`. */
export function Ceu({ children }: { children: ReactNode }) {
  const cores = useCores()

  return (
    <View style={[estilos.quadro, { backgroundColor: cores.ceu }]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="ceu" x1="0" y1="0" x2="1" y2="0.32">
            <Stop offset={0.22} stopColor={cores.ceu} />
            <Stop offset={1} stopColor={cores.ceuFim} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#ceu)" />
      </Svg>
      {children}
    </View>
  )
}

const estilos = StyleSheet.create({
  quadro: { overflow: 'hidden', borderRadius: RAIO.grande },
})
