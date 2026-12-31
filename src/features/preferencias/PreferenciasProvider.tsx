import { createContext, use, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Appearance } from 'react-native'

import { guardarPreferencias, lerPreferencias } from '@/data/preferencias/arquivo'
import { TextoMaior } from '@/design-system/useLetra'
import { SemMovimento } from '@/design-system/useReduzirMovimento'
import type { Preferencias } from '@/domain/preferencias'

type Valor = {
  preferencias: Preferencias
  /** Vale na hora. Devolve `false` se não deu para guardar para a próxima abertura. */
  mudarPreferencias: (mudanca: Partial<Preferencias>) => boolean
  /** Volta ao que está no aparelho. Depois de apagar tudo, é o padrão. */
  relerPreferencias: () => void
}

const Contexto = createContext<Valor | null>(null)

const MODO = { sistema: 'auto', claro: 'light', escuro: 'dark' } as const

/** O que vale antes de o banco abrir. Fica em volta do app inteiro. */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState(lerPreferencias)
  // Duas mudanças seguidas, antes de a tela se redesenhar, se somam em vez de a última desfazer a outra.
  const atuais = useRef(preferencias)
  const { tema, movimento, textoMaior } = preferencias

  // Muda o modo do app inteiro: as nossas cores, o teclado e as perguntas do sistema.
  useLayoutEffect(() => Appearance.setColorScheme(MODO[tema]), [tema])

  function mudarPreferencias(mudanca: Partial<Preferencias>) {
    const novas = { ...atuais.current, ...mudanca }
    atuais.current = novas
    setPreferencias(novas)
    return guardarPreferencias(novas)
  }

  function relerPreferencias() {
    atuais.current = lerPreferencias()
    setPreferencias(atuais.current)
  }

  return (
    <Contexto value={{ preferencias, mudarPreferencias, relerPreferencias }}>
      <SemMovimento value={movimento === 'reduzido'}>
        <TextoMaior value={textoMaior}>{children}</TextoMaior>
      </SemMovimento>
    </Contexto>
  )
}

export function usePreferencias(): Valor {
  const valor = use(Contexto)
  if (!valor) throw new Error('Falta o PreferenciasProvider em volta da tela')
  return valor
}
