import { useState, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'

import { Texto } from '@/design-system/Texto'
import { Alvo } from './Alvo'

export type Cena = { desenho: ReactNode; legenda: string }

type Props = {
  convite: string
  cenas: readonly Cena[]
  /** A cena que vem depois da última. */
  voltaPara?: number
}

/** Cada toque, em qualquer ponto do quadro, mostra a próxima cena. Dá a volta e não termina. */
export function Mudar({ convite, cenas, voltaPara = 0 }: Props) {
  const [atual, setAtual] = useState(0)
  const { desenho, legenda } = cenas[atual]!

  return (
    <Alvo
      nome={convite}
      estado={legenda}
      aoTocar={() => setAtual((cena) => (cena + 1 < cenas.length ? cena + 1 : voltaPara))}
      estilo={estilos.quadro}
    >
      {desenho}
      <Texto variante="secao" estilo={estilos.legenda}>
        {legenda}
      </Texto>
    </Alvo>
  )
}

const estilos = StyleSheet.create({
  quadro: { width: '100%', flexGrow: 1 },
  legenda: { textAlign: 'center' },
})
