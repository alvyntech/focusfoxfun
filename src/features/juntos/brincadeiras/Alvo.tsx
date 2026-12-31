import type { ReactNode } from 'react'
import {
  Animated,
  Pressable,
  StyleSheet,
  useAnimatedValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { ALVO_INFANTIL, ESPACO, RAIO } from '@/design-system/tokens'
import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'

type Props = {
  /** O nome para o leitor de tela. */
  nome: string
  /** O que se vê agora, também para o leitor de tela. */
  estado?: string
  escolhido?: boolean
  aoTocar: () => void
  estilo?: StyleProp<ViewStyle>
  children: ReactNode
}

/**
 * Tudo o que a criança toca passa por aqui, com pelo menos 2 cm de lado. O desenho encolhe um pouco e volta.
 * É só um reforço: com movimento reduzido, a resposta ao toque é a mudança do próprio desenho.
 */
export function Alvo({ nome, estado, escolhido, aoTocar, estilo, children }: Props) {
  const semMovimento = useReduzirMovimento()
  const escala = useAnimatedValue(1)

  const tocar = () => {
    aoTocar()
    if (semMovimento) return
    escala.setValue(0.92)
    Animated.timing(escala, { toValue: 1, duration: 230, useNativeDriver: true }).start()
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nome}
      accessibilityValue={estado === undefined ? undefined : { text: estado }}
      accessibilityState={escolhido === undefined ? undefined : { selected: escolhido }}
      onPress={tocar}
      style={[estilos.alvo, estilo]}
    >
      <Animated.View style={[estilos.desenho, { transform: [{ scale: escala }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  alvo: {
    minWidth: ALVO_INFANTIL,
    minHeight: ALVO_INFANTIL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RAIO.grande,
  },
  desenho: { maxWidth: '100%', alignItems: 'center', gap: ESPACO.p },
})
