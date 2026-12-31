import { useFocusEffect } from 'expo-router'
import Check from 'lucide-react-native/icons/check'
import { useCallback, useRef, useState } from 'react'
import { View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  /** O texto da ideia. `undefined` quando não há nenhuma. */
  ideia: string | undefined
  /** Rejeita se não der para guardar. */
  aoTirar: () => Promise<void>
}

/** A ideia escolhida em uma microaula. “Fizemos” e “Tirar de hoje” fazem o mesmo, e nada fica guardado. */
export function IdeiaDeHoje({ ideia, aoTirar }: Props) {
  const { inicio, microaulas } = useTextos()
  const textos = inicio.ideiaDeHoje
  const [situacao, setSituacao] = useState<'parada' | 'tirando' | 'falhou' | 'saiu'>('parada')
  const ocupado = useRef(false)
  const saiu = situacao === 'saiu'
  useAnuncioNoIOS(saiu ? textos.saiu : undefined)

  // As abas não desmontam. Sem isto, o aviso ainda estaria aqui na volta, até por cima de uma ideia nova.
  useFocusEffect(
    useCallback(() => () => setSituacao((atual) => (atual === 'tirando' ? atual : 'parada')), []),
  )

  async function tirar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('tirando')
    try {
      await aoTirar()
      setSituacao('saiu')
    } catch {
      setSituacao('falhou')
    }
    ocupado.current = false
  }

  if (saiu) {
    return (
      <View accessibilityLiveRegion="polite">
        <Texto variante="apoio" cor="positivo">
          {textos.saiu}
        </Texto>
      </View>
    )
  }
  if (ideia === undefined) return null

  const tirando = situacao === 'tirando'
  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {textos.titulo}
      </Texto>
      <Texto>{ideia}</Texto>
      {situacao === 'falhou' && <MensagemDeErro texto={microaulas.naoGuardou} />}
      <Botao
        tipo="secundario"
        icone={Check}
        rotulo={textos.fizemos}
        ocupado={tirando}
        aoTocar={() => void tirar()}
      />
      <Botao tipo="texto" rotulo={textos.tirar} ocupado={tirando} aoTocar={() => void tirar()} />
    </Cartao>
  )
}
