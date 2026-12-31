import Check from 'lucide-react-native/icons/check'
import ChevronRight from 'lucide-react-native/icons/chevron-right'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icone } from '@/design-system/Icone'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import type { Arte } from '@/domain/conteudo'
import { useTextos } from '@/features/idioma/useTextos'

type Props = { arte: Arte; titulo: string; lida: boolean; aoTocar: () => void }

/** Uma microaula na lista. “Lida” só informa: ela continua ali e pode ser lida de novo. */
export function ItemDaMicroaula({ arte, titulo, lida, aoTocar }: Props) {
  const cores = useCores()
  const { grande } = useLetra()
  const { microaulas } = useTextos()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lida ? `${titulo}, ${microaulas.lida}` : titulo}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.item,
        grande && estilos.emColuna,
        {
          backgroundColor: pressed ? cores.destaqueSuave : cores.cartao,
          borderColor: cores.contorno,
        },
      ]}
    >
      <Figura nome={arte} />
      <View style={!grande && estilos.textos}>
        <Texto variante="rotulo">{titulo}</Texto>
        {lida && (
          <View style={estilos.lida}>
            <Icone desenho={Check} cor="positivo" tamanho={16} />
            <Texto variante="apoio" cor="positivo">
              {microaulas.lida}
            </Texto>
          </View>
        )}
      </View>
      {!grande && <Icone desenho={ChevronRight} cor="textoSecundario" />}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  item: {
    minHeight: TOQUE_MINIMO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACO.m,
    padding: ESPACO.m,
    borderWidth: 1,
    borderRadius: RAIO.cartao,
  },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  textos: { flex: 1 },
  lida: { flexDirection: 'row', alignItems: 'center', gap: ESPACO.pp },
})
