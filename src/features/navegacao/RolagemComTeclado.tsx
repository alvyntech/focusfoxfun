import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native'

import { ESPACO } from '@/design-system/tokens'

type Props = {
  /** Fica preso acima do que rola. */
  topo?: ReactNode
  /** Fica preso abaixo do que rola. */
  rodape?: ReactNode
  /** O gesto de voltar do VoiceOver, um Z com dois dedos. */
  aoVoltar?: () => void
  children: ReactNode
}

/**
 * O corpo de uma tela: rola e abre espaço para o teclado, para o campo não ficar escondido atrás dele. Ponha
 * direto dentro do `SafeAreaView`, porque a conta do teclado usa a posição em relação a quem está em volta.
 */
export function RolagemComTeclado({ topo, rodape, aoVoltar, children }: Props) {
  return (
    // No iPhone, quem abre espaço para o teclado é a própria ScrollView.
    <KeyboardAvoidingView
      behavior="padding"
      enabled={Platform.OS === 'android'}
      onAccessibilityEscape={aoVoltar}
      // Sem fundo nem borda, o React Native descartaria esta view no iPhone, e o gesto junto.
      collapsable={false}
      style={estilos.tudo}
    >
      {topo}
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={estilos.conteudo}
      >
        {children}
      </ScrollView>
      {rodape}
    </KeyboardAvoidingView>
  )
}

const estilos = StyleSheet.create({
  tudo: { flex: 1 },
  conteudo: { padding: ESPACO.g, gap: ESPACO.g },
})
