import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'

// Provisória. Os textos vão para src/locales/ na #27.
export function TelaInicial() {
  const cores = useCores()

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Texto variante="marca" cabecalho>
          Pipali
        </Texto>
        <Texto cor="textoSecundario">Um tempo só de vocês. O app ainda está em construção.</Texto>
      </ScrollView>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: ESPACO.gg, gap: ESPACO.p },
})
