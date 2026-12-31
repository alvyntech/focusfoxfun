import { useRouter } from 'expo-router'
import ArrowLeft from 'lucide-react-native/icons/arrow-left'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BotaoDeIcone } from '@/design-system/BotaoDeIcone'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useTextos } from '@/features/idioma/useTextos'
import { RolagemComTeclado } from './RolagemComTeclado'

type Props = {
  titulo: string
  children: ReactNode
  /** Fica preso embaixo, sempre à vista, como o botão Salvar. */
  rodape?: ReactNode
}

/** A moldura das telas que abrem por cima das abas, com o botão de voltar. */
export function TelaEmpilhada({ titulo, children, rodape }: Props) {
  const cores = useCores()
  const router = useRouter()
  const { navegacao } = useTextos()

  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/'))

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <RolagemComTeclado
        aoVoltar={voltar}
        rodape={rodape && <View style={estilos.rodape}>{rodape}</View>}
        topo={
          <View style={estilos.topo}>
            <BotaoDeIcone rotulo={navegacao.voltar} icone={ArrowLeft} aoTocar={voltar} />
          </View>
        }
      >
        <Texto variante="titulo" cabecalho>
          {titulo}
        </Texto>
        {children}
      </RolagemComTeclado>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  topo: { flexDirection: 'row', paddingHorizontal: ESPACO.p, paddingVertical: ESPACO.pp },
  rodape: { gap: ESPACO.p, paddingHorizontal: ESPACO.g, paddingVertical: ESPACO.p },
})
