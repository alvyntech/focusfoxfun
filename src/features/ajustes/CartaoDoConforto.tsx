import { useState } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { ControlesDeConforto } from '@/features/conforto/ControlesDeConforto'
import { useTextos } from '@/features/idioma/useTextos'
import { useTemJuntos } from '@/features/perfil/useTemJuntos'

const lerSom = async ({ ajustes }: Repositorios) => (await ajustes.ler()).som

/** Tudo vale na hora. O som fica no banco, com os ajustes, e o resto nas preferências do aparelho. */
export function CartaoDoConforto() {
  const { conforto, naoGuardou } = useTextos().ajustes
  const { dados, falhou, reler, escrever } = useLeitura(lerSom)
  const temJuntos = useTemJuntos()
  const [escolhido, setEscolhido] = useState<boolean | null>(null)
  const [guardou, setGuardou] = useState(true)

  async function mudarSom(som: boolean) {
    setEscolhido(som)
    setGuardou(true)
    try {
      await escrever(({ ajustes }) => ajustes.mudar({ som }))
    } catch {
      setGuardou(false)
    }
  }

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {conforto.titulo}
      </Texto>
      <ControlesDeConforto
        temJuntos={temJuntos}
        som={escolhido ?? dados ?? false}
        aoMudarSom={(som) => void mudarSom(som)}
      />
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {!guardou && <MensagemDeErro texto={naoGuardou} />}
    </Cartao>
  )
}
