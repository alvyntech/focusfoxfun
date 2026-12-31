import { createContext, use } from 'react'

export const ContextoDeRecarregar = createContext<(() => void) | null>(null)

/**
 * Lê o perfil de novo e refaz as telas abertas. Chame depois de trocar tudo o que está no banco. Só
 * funciona dentro de `PortaDoPerfil`.
 */
export function useRecarregarDados(): () => void {
  const recarregar = use(ContextoDeRecarregar)
  if (!recarregar) throw new Error('useRecarregarDados precisa estar dentro de PortaDoPerfil')
  return recarregar
}
