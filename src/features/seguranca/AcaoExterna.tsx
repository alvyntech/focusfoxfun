import type { LucideIcon } from 'lucide-react-native'
import { useState } from 'react'
import { Linking } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'

type Props = {
  rotulo: string
  /** Diferencia botões com o mesmo rótulo no leitor de tela. */
  nomeAcessivel?: string
  dica: string
  icone: LucideIcon
  tipo?: 'primario' | 'secundario'
  /** Uma página, com `https:`, ou uma ligação, com `tel:`. */
  endereco: string
  seNaoAbrir: { mensagem: string; paraCopiar: string }
}

/** Sai do app, e só por um toque do adulto. Se nada abrir, mostra por escrito o que ele precisa. */
export function AcaoExterna({ endereco, seNaoAbrir, tipo = 'secundario', ...botao }: Props) {
  const [naoAbriu, setNaoAbriu] = useState(false)

  // Sem perguntar antes com canOpenURL: nos dois sistemas ele responde “não” a esquemas não declarados.
  const abrir = () =>
    Linking.openURL(endereco).then(
      () => setNaoAbriu(false),
      () => setNaoAbriu(true),
    )

  return (
    <>
      <Botao {...botao} tipo={tipo} aoTocar={() => void abrir()} />
      {naoAbriu && (
        <>
          <MensagemDeErro texto={seNaoAbrir.mensagem} />
          <Texto variante="rotulo" selecionavel>
            {seNaoAbrir.paraCopiar}
          </Texto>
        </>
      )}
    </>
  )
}
