import { ScrollView, StyleSheet, Text, useColorScheme } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// Cores de docs/prototype/src/estilo.css. Os tokens do design system (#15) substituem estes valores,
// e os textos vão para src/locales/ na #27.
const CORES = {
  claro: { fundo: '#f7f8fc', texto: '#201c3e', textoSecundario: '#676782' },
  escuro: { fundo: '#131321', texto: '#f4f3ff', textoSecundario: '#b5b4cf' },
}

export function TelaInicial() {
  const cores = useColorScheme() === 'dark' ? CORES.escuro : CORES.claro

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text accessibilityRole="header" style={[estilos.titulo, { color: cores.texto }]}>
          Pipali
        </Text>
        <Text style={[estilos.texto, { color: cores.textoSecundario }]}>
          Um tempo só de vocês. O app ainda está em construção.
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 8 },
  titulo: { fontSize: 32, fontWeight: '700' },
  texto: { fontSize: 17, lineHeight: 25 },
})
