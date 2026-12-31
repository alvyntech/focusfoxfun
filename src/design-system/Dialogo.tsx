import X from 'lucide-react-native/icons/x'
import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { BotaoDeIcone } from './BotaoDeIcone'
import { Texto } from './Texto'
import { ESPACO, RAIO } from './tokens'
import { useCores } from './useCores'
import { useReduzirMovimento } from './useReduzirMovimento'

/** Daqui para cima, o diálogo fica no meio da tela. Abaixo, sobe pela borda de baixo. */
const TELA_LARGA = 600

type Props = {
  visivel: boolean
  titulo: string
  textoFechar: string
  /** Também é chamado pelo toque fora do diálogo e pelo botão Voltar do Android. */
  aoFechar: () => void
  children: ReactNode
}

export function Dialogo({ visivel, titulo, textoFechar, aoFechar, children }: Props) {
  const cores = useCores()
  const margens = useSafeAreaInsets()
  const larga = useWindowDimensions().width >= TELA_LARGA
  const reduzirMovimento = useReduzirMovimento()

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      visible={visivel}
      animationType={reduzirMovimento ? 'none' : 'fade'}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
      onRequestClose={aoFechar}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          estilos.tela,
          { paddingTop: margens.top + ESPACO.xg },
          larga && { justifyContent: 'center', paddingBottom: margens.bottom + ESPACO.xg },
        ]}
      >
        {/* Fora do leitor de tela, que já tem o botão de fechar. */}
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={aoFechar}
          style={[StyleSheet.absoluteFill, { backgroundColor: cores.veu }]}
        />
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={aoFechar}
          style={[estilos.caixa, larga && estilos.caixaNoMeio, { backgroundColor: cores.cartao }]}
        >
          {/* O título rola junto: com letra grande, preso no topo ele tomaria o diálogo todo. */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              estilos.conteudo,
              {
                paddingBottom: (larga ? 0 : margens.bottom) + ESPACO.gg,
                paddingLeft: margens.left + ESPACO.gg,
                paddingRight: margens.right + ESPACO.gg,
              },
            ]}
          >
            <View style={estilos.topo}>
              <Texto variante="secao" cabecalho estilo={estilos.titulo}>
                {titulo}
              </Texto>
              <BotaoDeIcone rotulo={textoFechar} icone={X} aoTocar={aoFechar} />
            </View>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  caixa: {
    flexShrink: 1,
    width: '100%',
    maxWidth: 560,
    borderTopLeftRadius: RAIO.grande,
    borderTopRightRadius: RAIO.grande,
    overflow: 'hidden',
  },
  caixaNoMeio: { borderBottomLeftRadius: RAIO.grande, borderBottomRightRadius: RAIO.grande },
  conteudo: { paddingTop: ESPACO.m, gap: ESPACO.g },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: ESPACO.p },
  titulo: { flex: 1, paddingTop: ESPACO.m },
})
