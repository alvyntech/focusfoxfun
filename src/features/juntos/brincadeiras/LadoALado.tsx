import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { ESPACO } from '@/design-system/tokens'

/** Vários alvos no mesmo quadro. Em 320 de largura cabem dois por linha. */
export const LadoALado = ({ children }: { children: ReactNode }) => (
  <View style={estilos.linha}>{children}</View>
)

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ESPACO.p,
  },
})
