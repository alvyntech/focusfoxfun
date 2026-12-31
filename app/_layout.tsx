import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'
import { PortaDoBanco } from '@/features/banco/PortaDoBanco'

export default function Layout() {
  const reduzirMovimento = useReduzirMovimento()

  return (
    <>
      <StatusBar style="auto" />
      <PortaDoBanco>
        <Stack
          screenOptions={{
            headerShown: false,
            // A pilha nativa não consulta “reduzir movimento” por conta própria.
            animation: reduzirMovimento ? 'none' : undefined,
          }}
        />
      </PortaDoBanco>
    </>
  )
}
