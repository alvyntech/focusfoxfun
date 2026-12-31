import { useRef, useState } from 'react'

import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { CamposDoPerfil } from './CamposDoPerfil'
import { usePerfil } from './usePerfil'

type Props = { aoFechar: () => void; aoGuardar: () => void }

/** Monte só enquanto estiver aberto: ele começa com o perfil de agora. */
export function DialogoDoPerfil({ aoFechar, aoGuardar }: Props) {
  const { perfil: textos, comum } = useTextos()
  const { perfil, guardarPerfil } = usePerfil()
  const [apelido, setApelido] = useState(perfil.apelido ?? '')
  const [faixa, setFaixa] = useState(perfil.faixa)
  const [situacao, setSituacao] = useState<'parada' | 'guardando' | 'falhou'>('parada')
  const ocupado = useRef(false)
  const guardando = situacao === 'guardando'

  async function guardar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('guardando')
    try {
      await guardarPerfil({ apelido, faixa })
      aoGuardar()
    } catch {
      setSituacao('falhou')
      ocupado.current = false
    }
  }

  return (
    <Dialogo
      visivel
      titulo={textos.mudar}
      textoFechar={comum.fechar}
      aoFechar={() => {
        if (!guardando) aoFechar()
      }}
    >
      <CamposDoPerfil
        apelido={apelido}
        aoMudarApelido={setApelido}
        faixa={faixa}
        aoMudarFaixa={setFaixa}
      />
      <Texto variante="apoio" cor="textoSecundario">
        {textos.trocarNaoApaga}
      </Texto>
      {situacao === 'falhou' && <MensagemDeErro texto={comum.naoGuardou} />}
      <Botao
        rotulo={guardando ? comum.guardando : comum.guardar}
        ocupado={guardando}
        aoTocar={() => void guardar()}
      />
    </Dialogo>
  )
}
