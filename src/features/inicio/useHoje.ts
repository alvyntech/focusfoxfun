import { useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

import { dataDe, type Data } from '@/domain/data'

/** Avisa quando o dia pode ter virado: à meia-noite e quando o app volta ao primeiro plano. */
function escutarODia(avisar: () => void) {
  let relogio: ReturnType<typeof setTimeout>

  const agendar = () => {
    clearTimeout(relogio)
    const agora = new Date()
    // O construtor acerta a virada do mês e os dias de 23 ou 25 horas do horário de verão.
    const meiaNoite = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1)
    relogio = setTimeout(() => {
      agendar()
      avisar()
    }, meiaNoite.getTime() - agora.getTime())
  }
  agendar()

  // Em segundo plano o relógio pode parar, e a pessoa pode ter mudado o fuso ou a data.
  const escuta = AppState.addEventListener('change', (situacao) => {
    if (situacao !== 'active') return
    agendar()
    avisar()
  })

  return () => {
    clearTimeout(relogio)
    escuta.remove()
  }
}

/** O dia de hoje no fuso do aparelho. A tela se redesenha quando ele muda, mesmo aberta. */
export const useHoje = (): Data => useSyncExternalStore(escutarODia, () => dataDe(new Date()))
