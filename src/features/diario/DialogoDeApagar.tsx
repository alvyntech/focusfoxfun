import Trash2 from 'lucide-react-native/icons/trash-2'
import { useRef, useState } from 'react'

import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  titulo: string
  /** O que vai ser apagado, para a pessoa reconhecer. */
  oQue: string
  explicacao?: string
  /** Rejeita se não apagar. Depois de apagar, quem usa fecha o diálogo ou sai da tela. */
  aoApagar: () => Promise<void>
  aoFechar: () => void
}

/** Pede confirmação antes de apagar, porque não há como desfazer. Monte só enquanto estiver aberto. */
export function DialogoDeApagar({ titulo, oQue, explicacao, aoApagar, aoFechar }: Props) {
  const { comum } = useTextos()
  const [situacao, setSituacao] = useState<'parada' | 'apagando' | 'falhou'>('parada')
  const ocupado = useRef(false)
  const apagando = situacao === 'apagando'

  async function apagar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('apagando')
    try {
      await aoApagar()
    } catch {
      setSituacao('falhou')
      ocupado.current = false
    }
  }

  const fechar = () => {
    if (!ocupado.current) aoFechar()
  }

  return (
    <Dialogo visivel titulo={titulo} textoFechar={comum.fechar} aoFechar={fechar}>
      <Texto variante="rotulo">{oQue}</Texto>
      {explicacao && <Texto cor="textoSecundario">{explicacao}</Texto>}
      {situacao === 'falhou' && <MensagemDeErro texto={comum.naoApagou} />}
      <Botao
        tipo="perigo"
        icone={Trash2}
        rotulo={comum.apagar}
        ocupado={apagando}
        aoTocar={() => void apagar()}
      />
      <Botao tipo="texto" rotulo={comum.cancelar} desativado={apagando} aoTocar={fechar} />
    </Dialogo>
  )
}
