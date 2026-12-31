import { useState, type ReactNode } from 'react'
import { Animated, StyleSheet, useAnimatedValue, View } from 'react-native'

import { Texto } from '@/design-system/Texto'
import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'
import { Alvo } from './Alvo'

type Lugar = { x: number; y: number; giro: number; legenda: string }

type Props = { convite: string; desenho: ReactNode; lugares: readonly [Lugar, Lugar] }

/** Cada toque leva o desenho ao outro lugar. Com movimento reduzido, ele já aparece lá. */
export function Mover({ convite, desenho, lugares }: Props) {
  const semMovimento = useReduzirMovimento()
  const [foi, setFoi] = useState(false)
  const caminho = useAnimatedValue(0)
  const [aqui, la] = lugares
  const { legenda } = foi ? la : aqui

  const entre = (inicio: number, fim: number) =>
    caminho.interpolate({ inputRange: [0, 1], outputRange: [inicio, fim] })

  const mover = () => {
    const destino = foi ? 0 : 1
    setFoi(!foi)
    if (semMovimento) caminho.setValue(destino)
    else {
      Animated.timing(caminho, { toValue: destino, duration: 700, useNativeDriver: true }).start()
    }
  }

  return (
    <Alvo nome={convite} estado={legenda} aoTocar={mover} estilo={estilos.quadro}>
      <View style={estilos.espaco}>
        <Animated.View
          style={{
            transform: [
              { translateX: entre(aqui.x, la.x) },
              { translateY: entre(aqui.y, la.y) },
              {
                rotate: caminho.interpolate({
                  inputRange: [0, 1],
                  outputRange: [`${aqui.giro}deg`, `${la.giro}deg`],
                }),
              },
            ],
          }}
        >
          {desenho}
        </Animated.View>
      </View>
      <Texto variante="secao" estilo={estilos.legenda}>
        {legenda}
      </Texto>
    </Alvo>
  )
}

const estilos = StyleSheet.create({
  quadro: { width: '100%', flexGrow: 1 },
  espaco: { height: 172, justifyContent: 'center' },
  legenda: { textAlign: 'center' },
})
