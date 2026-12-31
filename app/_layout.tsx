import { Stack, ThemeProvider } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'

import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'
import { PortaDoBanco } from '@/features/banco/PortaDoBanco'
import { apagarExportados } from '@/features/exportar/arquivo'
import { useTemaDaNavegacao } from '@/features/navegacao/useTemaDaNavegacao'
import { PortaDoPerfil } from '@/features/perfil/PortaDoPerfil'
import { EscutaDoLembrete } from '@/features/piloto/pecas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { apagarPdfs } from '@/features/resumo/pdf'

// Quem chega por um link direto, como focusfoxfun://seguranca, também encontra as abas ao voltar.
export const unstable_settings = { anchor: '(abas)' }

// O idioma, o tema e o movimento valem também na tela que explica que o banco não abriu.
export default function Layout() {
  return (
    <PreferenciasProvider>
      <App />
    </PreferenciasProvider>
  )
}

function App() {
  const reduzirMovimento = useReduzirMovimento()
  // O app pode ter sido fechado antes de apagar o último.
  useEffect(apagarPdfs, [])

  // Se o app fechou antes da hora, o arquivo legível de uma exportação ainda pode estar aqui.
  useEffect(apagarExportados, [])

  return (
    <ThemeProvider value={useTemaDaNavegacao()}>
      <StatusBar style="auto" />
      <PortaDoBanco>
        <PortaDoPerfil>
          <Stack
            screenOptions={{
              headerShown: false,
              // A pilha nativa não consulta “reduzir movimento” por conta própria.
              animation: reduzirMovimento ? 'none' : undefined,
            }}
          />
          <EscutaDoLembrete />
        </PortaDoPerfil>
      </PortaDoBanco>
    </ThemeProvider>
  )
}
