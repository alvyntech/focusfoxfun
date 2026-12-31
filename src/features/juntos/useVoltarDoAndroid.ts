import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { BackHandler } from 'react-native'

/** Troca o que o Voltar do Android faz enquanto esta tela está à frente. */
export function useVoltarDoAndroid(acao: () => void) {
  useFocusEffect(
    useCallback(() => {
      const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
        acao()
        return true
      })
      return () => escuta.remove()
    }, [acao]),
  )
}
