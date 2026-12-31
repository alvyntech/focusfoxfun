// O foco das rotas, de mentira. No teste: vi.mock('expo-router', async () => ({
//   ...(await import('<caminho>/tests/apoio/foco')), useRouter: ... }))
import { useEffect, useSyncExternalStore } from 'react'

let comFoco = true
const escutas = new Set<() => void>()

/** Como sair para outra aba (`false`) e voltar (`true`), sem desmontar a tela. Chame dentro de `act`. */
export const mudarFoco = (novo: boolean) => {
  comFoco = novo
  escutas.forEach((escuta) => escuta())
}

export function useFocusEffect(efeito: () => void | (() => void)) {
  const ativo = useSyncExternalStore(
    (escuta) => {
      escutas.add(escuta)
      return () => escutas.delete(escuta)
    },
    () => comFoco,
  )
  useEffect(() => (ativo ? efeito() : undefined), [ativo, efeito])
}
