import { useState } from 'react'

import { Alvo } from './Alvo'
import { Bolha } from './desenhos'
import { LadoALado } from './LadoALado'

type Props = {
  /** Ganha o número de cada uma. */
  nome: string
  inteira: string
  estourada: string
}

const BOLHAS = [1, 2, 3]

/** Cada bolha estoura com um toque e volta com outro. Não há contagem nem fim. */
export function Estourar({ nome, inteira, estourada }: Props) {
  const [estouradas, setEstouradas] = useState<readonly number[]>([])

  return (
    <LadoALado>
      {BOLHAS.map((bolha) => {
        const estourou = estouradas.includes(bolha)
        return (
          <Alvo
            key={bolha}
            nome={`${nome} ${bolha}`}
            estado={estourou ? estourada : inteira}
            aoTocar={() =>
              setEstouradas((atuais) =>
                atuais.includes(bolha) ? atuais.filter((b) => b !== bolha) : [...atuais, bolha],
              )
            }
          >
            <Bolha estourada={estourou} />
          </Alvo>
        )
      })}
    </LadoALado>
  )
}
