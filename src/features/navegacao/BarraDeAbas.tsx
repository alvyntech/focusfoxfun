import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { Icone } from '@/design-system/Icone'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import { useTextos } from '@/features/idioma/useTextos'
import { useTemJuntos } from '@/features/perfil/useTemJuntos'
import { ABAS } from './abas'

/** Largura de “Microaulas”, a palavra mais longa da barra, com a letra no tamanho normal. */
const PALAVRA_MAIS_LONGA = 58
const LARGURA_MAXIMA = 640

type Props = Pick<BottomTabBarProps, 'state' | 'emitter' | 'navigateToTab'>

export function BarraDeAbas({ state, emitter, navigateToTab }: Props) {
  const cores = useCores()
  const { navegacao } = useTextos()
  const temJuntos = useTemJuntos()
  // A rota de Juntos continua existindo. Quem chega a ela por outro caminho encontra `SoComJuntos`.
  const abas = ABAS.filter(({ nome }) => temJuntos || nome !== 'juntos')
  const { width } = useWindowDimensions()
  const { escala } = useLetra()
  const margens = useSafeAreaInsets()
  const largura = Math.min(width - margens.left - margens.right, LARGURA_MAXIMA)

  // Quando a letra cresce, cinco colunas partiriam as palavras. Aí os itens ficam sem ícone e
  // ocupam quantas linhas precisarem.
  const emColunas =
    (largura - 2 * ESPACO.pp) / abas.length >= PALAVRA_MAIS_LONGA * escala + ESPACO.pp

  const tocar = (chave: string, atual: boolean) => {
    const evento = emitter.emit({ type: 'tabPress', target: chave, canPreventDefault: true })
    if (!atual && !evento.defaultPrevented) navigateToTab(chave)
  }

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={[estilos.barra, { backgroundColor: cores.cartao, borderColor: cores.linha }]}
    >
      <View accessibilityRole="tablist" style={[estilos.abas, !emColunas && estilos.emLinhas]}>
        {abas.map((aba, posicao) => {
          const naBarra = state.routes.findIndex(({ name }) => name === aba.rota)
          const { key } = state.routes[naBarra]!
          const atual = naBarra === state.index
          const rotulo = navegacao.abas[aba.nome]
          const cor = atual ? 'destaque' : 'textoSecundario'

          return (
            <Pressable
              key={key}
              // O VoiceOver não anuncia o papel “tab”, então a posição vai no rótulo.
              {...(Platform.OS === 'ios'
                ? {
                    accessibilityRole: 'button',
                    accessibilityLabel: navegacao.abaNoIOS(rotulo, posicao + 1, abas.length),
                  }
                : { accessibilityRole: 'tab' })}
              accessibilityState={{ selected: atual }}
              onPress={() => tocar(key, atual)}
              style={({ pressed }) => [
                estilos.aba,
                emColunas && estilos.coluna,
                { backgroundColor: atual || pressed ? cores.destaqueSuave : cores.cartao },
              ]}
            >
              {/* O traço mostra a aba atual também para quem não distingue a cor. */}
              <View
                style={[estilos.traco, { backgroundColor: atual ? cores.destaque : 'transparent' }]}
              />
              {emColunas && <Icone desenho={aba.icone} cor={cor} tamanho={22} />}
              <Texto variante="etiqueta" cor={cor} estilo={estilos.rotulo}>
                {rotulo}
              </Texto>
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  barra: { borderTopWidth: 1 },
  abas: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: LARGURA_MAXIMA,
    alignSelf: 'center',
    padding: ESPACO.pp,
  },
  emLinhas: { flexWrap: 'wrap' },
  aba: {
    minHeight: TOQUE_MINIMO,
    minWidth: TOQUE_MINIMO,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: ESPACO.pp,
    paddingBottom: ESPACO.p,
    paddingHorizontal: ESPACO.m,
    borderRadius: RAIO.campo,
  },
  coluna: { flex: 1, justifyContent: 'flex-start', paddingHorizontal: 0 },
  traco: { height: 3, width: ESPACO.gg, borderRadius: 2 },
  rotulo: { textAlign: 'center' },
})
