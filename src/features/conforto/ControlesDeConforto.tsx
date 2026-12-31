import AArrowUp from 'lucide-react-native/icons/a-arrow-up'
import Volume2 from 'lucide-react-native/icons/volume-2'
import Wind from 'lucide-react-native/icons/wind'
import { useState } from 'react'

import { Alternador } from '@/design-system/Alternador'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'
import { TEMAS, type Preferencias } from '@/domain/preferencias'
import { useTextos } from '@/features/idioma/useTextos'
import { usePreferencias } from '@/features/preferencias/PreferenciasProvider'

type Props = {
  /** Só Juntos tem som. Abaixo de 2 anos, o controle não faria nada. */
  temJuntos: boolean
  /** Fica no banco, com os ajustes. Quem usa os controles é que guarda. */
  som: boolean
  aoMudarSom: (som: boolean) => void
}

/** Som, animações, texto maior e tema, nas boas-vindas e em Ajustes. */
export function ControlesDeConforto({ temJuntos, som, aoMudarSom }: Props) {
  const { conforto, naoGuardou } = useTextos().ajustes
  const { preferencias, mudarPreferencias } = usePreferencias()
  const semMovimento = useReduzirMovimento()
  const [guardou, setGuardou] = useState(true)
  const reduzidoNoApp = preferencias.movimento === 'reduzido'
  const reduzidoNoAparelho = semMovimento && !reduzidoNoApp

  const mudar = (mudanca: Partial<Preferencias>) => setGuardou(mudarPreferencias(mudanca))

  return (
    <>
      {temJuntos && (
        <Alternador
          rotulo={conforto.som}
          icone={Volume2}
          ligado={som}
          ajuda={conforto.ajudaDoSom}
          aoMudar={aoMudarSom}
        />
      )}
      <Alternador
        rotulo={conforto.animacoes}
        icone={Wind}
        ligado={!semMovimento}
        desativado={reduzidoNoAparelho}
        ajuda={reduzidoNoAparelho ? conforto.reduzidoNoAparelho : undefined}
        aoMudar={(ligado) => mudar({ movimento: ligado ? 'sistema' : 'reduzido' })}
      />
      <Alternador
        rotulo={conforto.textoMaior}
        icone={AArrowUp}
        ligado={preferencias.textoMaior}
        ajuda={conforto.somaAoAparelho}
        aoMudar={(textoMaior) => mudar({ textoMaior })}
      />
      <ListaDeOpcoes
        rotulo={conforto.tema}
        opcoes={TEMAS.map((valor) => ({ valor, rotulo: conforto.temas[valor] }))}
        escolhida={preferencias.tema}
        aoEscolher={(tema) => mudar({ tema })}
      />
      {!guardou && <MensagemDeErro texto={naoGuardou} />}
    </>
  )
}
