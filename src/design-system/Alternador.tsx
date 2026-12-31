import type { LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icone } from './Icone'
import { Texto } from './Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from './tokens'
import { useCores } from './useCores'
import { useLetra } from './useLetra'

type Props = {
  rotulo: string
  ligado: boolean
  aoMudar: (ligado: boolean) => void
  icone?: LucideIcon
  ajuda?: string
  /** Quando o app não pode mudar o valor. Diga o motivo na `ajuda`. */
  desativado?: boolean
}

/** Liga ou desliga na hora. A linha inteira é o alvo, e a posição da bolinha diz o estado sem depender da cor. */
export function Alternador({ rotulo, ligado, aoMudar, icone, ajuda, desativado = false }: Props) {
  const cores = useCores()
  const { grande } = useLetra()

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={rotulo}
      accessibilityHint={ajuda}
      accessibilityState={{ checked: ligado, disabled: desativado }}
      disabled={desativado}
      onPress={() => aoMudar(!ligado)}
      style={({ pressed }) => [
        estilos.linha,
        grande && estilos.emColuna,
        pressed && { backgroundColor: cores.destaqueSuave },
      ]}
    >
      {icone && <Icone desenho={icone} cor={desativado ? 'textoSecundario' : 'destaque'} />}
      <View style={!grande && estilos.textos}>
        <Texto variante="rotulo" cor={desativado ? 'textoSecundario' : 'texto'}>
          {rotulo}
        </Texto>
        {ajuda && (
          <Texto variante="apoio" cor="textoSecundario">
            {ajuda}
          </Texto>
        )}
      </View>
      <View
        style={[
          estilos.trilho,
          ligado && estilos.trilhoLigado,
          { backgroundColor: ligado && !desativado ? cores.destaque : cores.contorno },
        ]}
      >
        <View style={[estilos.bolinha, { backgroundColor: cores.cartao }]} />
      </View>
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  linha: {
    minHeight: TOQUE_MINIMO,
    minWidth: TOQUE_MINIMO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACO.m,
    paddingVertical: ESPACO.p,
    borderRadius: RAIO.campo,
  },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  textos: { flex: 1 },
  trilho: { width: 50, height: 30, borderRadius: 15, padding: 4, alignItems: 'flex-start' },
  trilhoLigado: { alignItems: 'flex-end' },
  bolinha: { width: 22, height: 22, borderRadius: 11 },
})
