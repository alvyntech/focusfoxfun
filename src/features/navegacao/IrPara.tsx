import { useFocusEffect, useRouter, type Href } from 'expo-router'
import { useCallback } from 'react'

/**
 * Leva a outra parte do app assim que esta tela estiver à frente. O `Redirect` do Expo Router poria outras
 * abas por cima das que já estão abertas.
 */
export function IrPara({ rota }: { rota: Href }) {
  const router = useRouter()
  useFocusEffect(useCallback(() => router.dismissTo(rota), [router, rota]))
  return null
}
