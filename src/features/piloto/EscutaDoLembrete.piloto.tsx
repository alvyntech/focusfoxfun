import { useRouter } from 'expo-router'
import { useEffect } from 'react'

import {
  deixarQuietoComOAppAberto,
  escutarToques,
  trocarTexto,
} from '@/data/lembrete/avisos.piloto'
import { useTextosDoPiloto } from './useTextosDoPiloto.piloto'

deixarQuietoComOAppAberto()

/** Abre a mensagem quando o adulto toca no aviso e mantém os avisos no idioma do app. */
export function EscutaDoLembrete() {
  const router = useRouter()
  const { lembrete } = useTextosDoPiloto()

  useEffect(
    () =>
      escutarToques((ate) => router.navigate({ pathname: '/mensagem-da-semana', params: { ate } })),
    [router],
  )

  // Se falhar, os avisos continuam no idioma anterior, e a próxima abertura tenta de novo.
  useEffect(() => void trocarTexto(lembrete).catch(() => undefined), [lembrete])

  return null
}
