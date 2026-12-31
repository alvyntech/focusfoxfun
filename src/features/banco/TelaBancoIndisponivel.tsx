import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import type { FalhaAoAbrir } from '@/data/banco/abertura'
import { lerPreferencias } from '@/data/preferencias/arquivo'
import { textosDe } from '@/locales'

// Cores de docs/prototype/src/estilo.css. Os componentes e tokens da #15 substituem estes valores.
const CORES = {
  claro: { fundo: '#f7f8fc', texto: '#201c3e', textoSecundario: '#676782' },
  escuro: { fundo: '#131321', texto: '#f4f3ff', textoSecundario: '#b5b4cf' },
}

type Props = { falha: FalhaAoAbrir; tentando: boolean; aoTentarDeNovo: () => void }

export function TelaBancoIndisponivel({ falha, tentando, aoTentarDeNovo }: Props) {
  const cores = useColorScheme() === 'dark' ? CORES.escuro : CORES.claro
  // O banco não abriu, então o idioma vem do arquivo de preferências ou do aparelho.
  const [{ banco }] = useState(() =>
    textosDe(lerPreferencias().idioma ?? Intl.DateTimeFormat().resolvedOptions().locale),
  )
  const { titulo, paragrafos } = banco.falhas[falha]

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text accessibilityRole="header" style={[estilos.titulo, { color: cores.texto }]}>
          {titulo}
        </Text>
        {paragrafos.map((paragrafo) => (
          <Text key={paragrafo} style={[estilos.texto, { color: cores.textoSecundario }]}>
            {paragrafo}
          </Text>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: tentando, disabled: tentando }}
          disabled={tentando}
          onPress={aoTentarDeNovo}
          style={[estilos.botao, { backgroundColor: cores.texto }]}
        >
          <Text style={[estilos.rotulo, { color: cores.fundo }]}>
            {tentando ? banco.tentando : banco.tentarDeNovo}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  titulo: { fontSize: 26, fontWeight: '700' },
  texto: { fontSize: 17, lineHeight: 25 },
  botao: { minHeight: 48, borderRadius: 16, padding: 12, justifyContent: 'center', marginTop: 12 },
  rotulo: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
})
