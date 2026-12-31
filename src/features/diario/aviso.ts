import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'

export type Aviso = 'guardado' | 'atualizado' | 'apagado'

// Fica fora das telas porque quem avisa, a tela do registro, já saiu quando o Diário aparece.
let pendente: Aviso | null = null

/** O Diário mostra este aviso da próxima vez que aparecer. */
export const avisarNoDiario = (aviso: Aviso) => {
  pendente = aviso
}

/**
 * O aviso do que acabou de acontecer. Some quando a pessoa sai da tela. `aoReceber` precisa ser sempre a mesma
 * função.
 */
export function useAvisoDoDiario(aoReceber: (aviso: Aviso) => void) {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  useFocusEffect(
    useCallback(() => {
      setAviso(pendente)
      if (pendente) aoReceber(pendente)
      pendente = null
      return () => setAviso(null)
    }, [aoReceber]),
  )
  return aviso
}
