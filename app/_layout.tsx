import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'

export default function Layout() {
  const reduzirMovimento = useReduzirMovimento()

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          // A pilha nativa não consulta “reduzir movimento” por conta própria.
          animation: reduzirMovimento ? 'none' : undefined,
        }}
      />
    </>
  )
}
