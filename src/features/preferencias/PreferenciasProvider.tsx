import { createContext, use, useLayoutEffect, useState, type ReactNode } from 'react'
import { Appearance } from 'react-native'

import { guardarPreferencias, lerPreferencias } from '@/data/preferencias/arquivo'
import { SemMovimento } from '@/design-system/useReduzirMovimento'
import type { Preferencias } from '@/domain/preferencias'

type Valor = {
  preferencias: Preferencias
  /** Vale na hora. Devolve `false` se não deu para guardar para a próxima abertura. */
  mudarPreferencias: (mudanca: Partial<Preferencias>) => boolean
}

const Contexto = createContext<Valor | null>(null)

const MODO = { sistema: 'auto', claro: 'light', escuro: 'dark' } as const

/** O que vale antes de o banco abrir. Fica em volta do app inteiro. */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState(lerPreferencias)
  const { tema, movimento } = preferencias

  // Muda o modo do app inteiro: as nossas cores, o teclado e as perguntas do sistema.
  useLayoutEffect(() => Appearance.setColorScheme(MODO[tema]), [tema])

  function mudarPreferencias(mudanca: Partial<Preferencias>) {
    const novas = { ...preferencias, ...mudanca }
    setPreferencias(novas)
    return guardarPreferencias(novas)
  }

  return (
    <Contexto value={{ preferencias, mudarPreferencias }}>
      <SemMovimento value={movimento === 'reduzido'}>{children}</SemMovimento>
    </Contexto>
  )
}

export function usePreferencias(): Valor {
  const valor = use(Contexto)
  if (!valor) throw new Error('Falta o PreferenciasProvider em volta da tela')
  return valor
}
