import { useState, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'

import { Texto } from '@/design-system/Texto'
import { useSons, type NomeDoSom } from '../som/useSons'
import { Alvo } from './Alvo'

export type Cena = {
  desenho: ReactNode
  legenda: string
  /** Toca quando um toque chega a esta cena, se o som estiver ligado. O desenho e a legenda dizem o mesmo. */
  som?: NomeDoSom
}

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
  const tocarSom = useSons(cenas.some(({ som }) => som))

  const avancar = () => {
    const proxima = atual + 1 < cenas.length ? atual + 1 : voltaPara
    setAtual(proxima)
    tocarSom(cenas[proxima]!.som ?? null)
  }

  return (
    <Alvo nome={convite} estado={legenda} aoTocar={avancar} estilo={estilos.quadro}>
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
