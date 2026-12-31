import { useRouter } from 'expo-router'
import Mail from 'lucide-react-native/icons/mail'
import { useRef, useState } from 'react'

import { cancelarTodos, estaLigado, ligar, pedirPermissao } from '@/data/lembrete/avisos.piloto'
import { Alternador } from '@/design-system/Alternador'
import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { dataDe } from '@/domain/data'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextosDoPiloto } from './useTextosDoPiloto.piloto'

/** Em Ajustes. A explicação fica à vista antes de o aparelho pedir a permissão. */
export function CartaoDoLembrete() {
  const router = useRouter()
  const { lembrete } = useTextosDoPiloto()
  // A permissão pode mudar nos ajustes do aparelho, então relê ao voltar para o app.
  const { dados: ligado, reler } = useLeitura(estaLigado)
  const [aviso, setAviso] = useState<'recusou' | 'falhou' | null>(null)
  const ocupado = useRef(false)

  async function mudar(novo: boolean) {
    if (ocupado.current) return
    ocupado.current = true
    setAviso(null)
    try {
      if (!novo) await cancelarTodos()
      else if (await pedirPermissao(lembrete)) await ligar(dataDe(new Date()), lembrete)
      else setAviso('recusou')
    } catch {
      setAviso('falhou')
    } finally {
      ocupado.current = false
      await reler()
    }
  }

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {lembrete.titulo}
      </Texto>
      <Texto>{lembrete.explicacao}</Texto>
      <Texto>{lembrete.permissao}</Texto>
      <Alternador
        rotulo={lembrete.ligar}
        ajuda={lembrete.duracao}
        ligado={ligado === true}
        desativado={ligado === undefined}
        aoMudar={(novo) => void mudar(novo)}
      />
      {aviso === 'recusou' && <Texto>{lembrete.recusou}</Texto>}
      {aviso === 'falhou' && <MensagemDeErro texto={lembrete.falhou} />}
      <Botao
        tipo="secundario"
        icone={Mail}
        rotulo={lembrete.verMensagem}
        aoTocar={() => router.navigate('/mensagem-da-semana')}
      />
    </Cartao>
  )
}
