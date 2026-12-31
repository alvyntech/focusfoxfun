import { useRouter } from 'expo-router'
import House from 'lucide-react-native/icons/house'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Cenario } from '@/design-system/ilustracoes/Cenario'
import { Ceu } from '@/design-system/ilustracoes/Ceu'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useCores } from '@/design-system/useCores'
import { useBrincadeiras } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { usePerfil } from '@/features/perfil/usePerfil'
import { useVoltarDoAndroid } from './useVoltarDoAndroid'

type Props = {
  /** O id da brincadeira que dá a ideia para depois. Pode ter saído do catálogo, e aí não há ideia. */
  ideiaDe: string | undefined
}

/** A despedida. A única saída é o início: daqui não se começa outra sessão. */
export function FimDaSessao({ ideiaDe }: Props) {
  const cores = useCores()
  const router = useRouter()
  const { fim } = useTextos().sessao
  const brincadeira = useBrincadeiras(usePerfil().perfil.faixa).find(({ id }) => id === ideiaDe)
  const sair = () => router.dismissTo('/')

  useAnuncioNoIOS(fim.titulo)
  useVoltarDoAndroid(sair)

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Ceu>
          <Cenario />
        </Ceu>
        <View accessibilityLiveRegion="polite">
          <Texto variante="titulo" cabecalho>
            {fim.titulo}
          </Texto>
        </View>
        <Texto cor="textoSecundario">{fim.descricao}</Texto>
        {brincadeira && (
          <Cartao>
            <Texto variante="secao" cabecalho>
              {fim.ideia}
            </Texto>
            <Texto>{brincadeira.ideiaParaDepois}</Texto>
            <Texto variante="apoio" cor="textoSecundario">
              {fim.opcional}
            </Texto>
          </Cartao>
        )}
        <Botao rotulo={fim.voltar} icone={House} aoTocar={sair} />
      </ScrollView>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { padding: ESPACO.g, gap: ESPACO.g },
})
