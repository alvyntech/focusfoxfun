import { useState, type ReactNode } from 'react'

import type { Perfil } from '@/domain/perfil'
import { ContextoDoPerfil } from '@/features/perfil/usePerfil'

type Props = { perfil?: Perfil; children: ReactNode }

/** Um perfil fictício em volta de uma tela, sem banco. Mudar vale na hora, como no app. */
export function ComPerfil({ perfil: inicial, children }: Props) {
  const [perfil, setPerfil] = useState<Perfil>(inicial ?? { apelido: 'Lia', faixa: '2_a_3' })
  return (
    <ContextoDoPerfil value={{ perfil, guardarPerfil: async (novo) => setPerfil(novo) }}>
      {children}
    </ContextoDoPerfil>
  )
}
