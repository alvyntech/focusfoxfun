import { useRouter } from 'expo-router'
import Play from 'lucide-react-native/icons/play'

import type { Repositorios } from '@/data/repositorios'
import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { Preparacao } from './Preparacao'

const lerAberta = ({ sessoes }: Repositorios) => sessoes.emAndamento()

/** Onde o adulto prepara a sessão ou retoma a que ficou aberta. Só daqui uma sessão começa. */
export function TelaJuntos() {
  const router = useRouter()
  const { juntos } = useTextos()
  const { dados: aberta, falhou, reler } = useLeitura(lerAberta)

  return (
    <TelaDeAba titulo={juntos.titulo}>
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {aberta && (
        <Cartao>
          <Texto variante="secao" cabecalho>
            {juntos.aberta.titulo}
          </Texto>
          <Texto cor="textoSecundario">{juntos.aberta.descricao}</Texto>
          <Botao
            rotulo={juntos.aberta.retomar}
            icone={Play}
            aoTocar={() => router.navigate('/sessao')}
          />
        </Cartao>
      )}
      {aberta === null && <Preparacao />}
    </TelaDeAba>
  )
}
