import { useRouter } from 'expo-router'
import Play from 'lucide-react-native/icons/play'

import type { Repositorios } from '@/data/repositorios'
import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { dataDe } from '@/domain/data'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextos } from '@/features/idioma/useTextos'
import { useHoje } from '@/features/inicio/useHoje'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { SoComJuntos } from '@/features/perfil/SoComJuntos'
import { Preparacao } from './Preparacao'

const lerSessoes = async ({ sessoes }: Repositorios) => {
  const [aberta, houveHoje] = await Promise.all([sessoes.emAndamento(), sessoes.houveHoje()])
  return { aberta, houveEm: houveHoje ? dataDe(new Date()) : null }
}

/** Onde o adulto prepara a sessão ou retoma a que ficou aberta. Só daqui uma sessão começa. */
export function TelaJuntos() {
  return (
    <SoComJuntos>
      <Juntos />
    </SoComJuntos>
  )
}

function Juntos() {
  const router = useRouter()
  const { juntos } = useTextos()
  const { dados, falhou, reler } = useLeitura(lerSessoes)
  // À meia-noite o aviso some mesmo com a tela aberta, e o que o adulto já escolheu continua.
  const hoje = useHoje()

  return (
    <TelaDeAba titulo={juntos.titulo}>
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {dados?.aberta && (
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
      {dados?.aberta === null && <Preparacao houveHoje={dados.houveEm === hoje} />}
    </TelaDeAba>
  )
}
