import { useState } from 'react'
import { StyleSheet } from 'react-native'

import { Figura, type NomeDaFigura } from '@/design-system/ilustracoes/Figura'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { Alvo } from './Alvo'
import { LadoALado } from './LadoALado'

type Props = { opcoes: readonly { figura: NomeDaFigura; nome: string }[] }

/** Duas figuras, e nenhuma é a certa. A última tocada fica contornada. */
export function Escolher({ opcoes }: Props) {
  const cores = useCores()
  const [escolhida, setEscolhida] = useState<NomeDaFigura | null>(null)

  return (
    <LadoALado>
      {opcoes.map(({ figura, nome }) => (
        <Alvo
          key={figura}
          nome={nome}
          escolhido={escolhida === figura}
          aoTocar={() => setEscolhida(figura)}
          estilo={[
            estilos.opcao,
            {
              backgroundColor: cores.cartao,
              borderColor: escolhida === figura ? cores.destaque : cores.cartao,
            },
          ]}
        >
          <Figura nome={figura} tamanho={92} />
          <Texto variante="secao">{nome}</Texto>
        </Alvo>
      ))}
    </LadoALado>
  )
}

const estilos = StyleSheet.create({ opcao: { borderWidth: 4, paddingVertical: ESPACO.m } })
