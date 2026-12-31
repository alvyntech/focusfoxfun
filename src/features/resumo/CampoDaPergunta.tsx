import type { LucideIcon } from 'lucide-react-native'
import { useRef, useState } from 'react'

import { Botao } from '@/design-system/Botao'
import { Campo } from '@/design-system/Campo'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { TAMANHO_DA_PERGUNTA } from '@/domain/pergunta'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  rotulo: string
  inicial?: string
  textoDoBotao: string
  tipoDoBotao?: 'primario' | 'secundario'
  icone?: LucideIcon
  /** Rejeita se não guardar, e o que foi escrito continua no campo. */
  aoGuardar: (texto: string) => Promise<unknown>
}

/** Escreve uma pergunta, nova ou que já existe. Depois de guardar, volta ao texto inicial. */
export function CampoDaPergunta({
  rotulo,
  inicial = '',
  textoDoBotao,
  tipoDoBotao,
  icone,
  aoGuardar,
}: Props) {
  const { resumo, comum } = useTextos()
  const [texto, setTexto] = useState(inicial)
  const [situacao, setSituacao] = useState<'parada' | 'guardando' | 'falhou'>('parada')
  const ocupado = useRef(false)
  const guardando = situacao === 'guardando'

  async function guardar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('guardando')
    try {
      await aoGuardar(texto)
      // Se a pessoa já começou a escrever outra, ela fica.
      setTexto((atual) => (atual === texto ? inicial : atual))
      setSituacao('parada')
    } catch {
      setSituacao('falhou')
    }
    ocupado.current = false
  }

  return (
    <>
      <Campo
        rotulo={rotulo}
        testID="campo-pergunta"
        valor={texto}
        aoMudar={setTexto}
        exemplo={resumo.perguntas.exemplo}
        variasLinhas
        teclado={{ maxLength: TAMANHO_DA_PERGUNTA }}
      />
      {situacao === 'falhou' && <MensagemDeErro texto={comum.naoGuardou} />}
      <Botao
        tipo={tipoDoBotao}
        icone={icone}
        rotulo={guardando ? comum.guardando : textoDoBotao}
        ocupado={guardando}
        desativado={texto.trim() === ''}
        aoTocar={() => void guardar()}
      />
    </>
  )
}
