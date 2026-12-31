import Check from 'lucide-react-native/icons/check'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icone } from '@/design-system/Icone'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'

type Props<Valor> = {
  rotulo: string
  opcoes: readonly { valor: Valor; rotulo: string }[]
  escolhida: Valor
  aoTocar: (valor: Valor) => void
}

/** Escolhas curtas lado a lado, que ocupam menos altura que `ListaDeOpcoes`. */
export function Fichas<Valor extends string | null>({
  rotulo,
  opcoes,
  escolhida,
  aoTocar,
}: Props<Valor>) {
  const cores = useCores()

  return (
    <View style={estilos.grupo}>
      <Texto variante="rotulo">{rotulo}</Texto>
      <View style={estilos.fichas}>
        {opcoes.map((opcao) => {
          const marcada = opcao.valor === escolhida
          return (
            <Pressable
              key={opcao.valor}
              accessibilityRole="button"
              accessibilityState={{ selected: marcada }}
              onPress={() => aoTocar(opcao.valor)}
              style={({ pressed }) => [
                estilos.ficha,
                {
                  backgroundColor: marcada || pressed ? cores.destaqueSuave : cores.cartao,
                  borderColor: marcada ? cores.destaque : cores.contorno,
                },
              ]}
            >
              {marcada && <Icone desenho={Check} cor="destaque" tamanho={18} />}
              <Texto variante="rotulo" cor={marcada ? 'destaque' : 'texto'} estilo={estilos.nome}>
                {opcao.rotulo}
              </Texto>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const estilos = StyleSheet.create({
  grupo: { gap: ESPACO.p },
  fichas: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO.p },
  ficha: {
    minHeight: TOQUE_MINIMO,
    minWidth: TOQUE_MINIMO,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ESPACO.pp,
    paddingVertical: ESPACO.p,
    paddingHorizontal: ESPACO.m,
    borderWidth: 1,
    borderRadius: RAIO.botao,
  },
  nome: { flexShrink: 1 },
})
