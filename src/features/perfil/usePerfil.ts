import { createContext, use } from 'react'

import type { Perfil } from '@/domain/perfil'

type Valor = {
  perfil: Perfil
  /** Todas as telas abertas mudam na hora. Rejeita se não der para guardar, e aí nada muda. */
  guardarPerfil: (perfil: Perfil) => Promise<void>
}

export const ContextoDoPerfil = createContext<Valor | null>(null)

/** O apelido e a faixa etária de agora. Só funciona dentro de `PortaDoPerfil`. */
export function usePerfil(): Valor {
  const valor = use(ContextoDoPerfil)
  if (!valor) throw new Error('usePerfil precisa estar dentro de PortaDoPerfil')
  return valor
}
