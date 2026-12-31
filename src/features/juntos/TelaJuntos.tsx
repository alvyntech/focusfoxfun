import { useRouter } from 'expo-router'
import Play from 'lucide-react-native/icons/play'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'

// Provisória, até a #23. A sessão abre fora do grupo das abas, que somem enquanto ela dura.
export function TelaJuntos() {
  const router = useRouter()
  const { juntos } = useTextos()

  return (
    <TelaDeAba titulo={juntos.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{juntos.emBreve}</Texto>
        <Botao
          rotulo={juntos.abrirSessao}
          icone={Play}
          aoTocar={() => router.navigate('/sessao')}
        />
      </Cartao>
    </TelaDeAba>
  )
}
