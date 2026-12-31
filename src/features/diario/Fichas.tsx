import Check from 'lucide-react-native/icons/check'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icone } from '@/design-system/Icone'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'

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
  // Com letra grande, uma palavra como “Comunicação” ocupa a ficha inteira: o sinal vai em cima dela.
  const { grande } = useLetra()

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
              // O grupo entra no nome: no Diário, “Sono” sozinho também é o botão que cria um registro.
              accessibilityLabel={`${opcao.rotulo}, ${rotulo}`}
              accessibilityState={{ selected: marcada }}
              onPress={() => aoTocar(opcao.valor)}
              style={({ pressed }) => [
                estilos.ficha,
                grande && estilos.grande,
                {
                  backgroundColor: marcada || pressed ? cores.destaqueSuave : cores.cartao,
                  borderColor: marcada ? cores.destaque : cores.contorno,
                },
              ]}
            >
              {marcada && <Icone desenho={Check} cor="destaque" tamanho={18} />}
              <Texto
                variante={grande ? 'apoio' : 'rotulo'}
                cor={marcada ? 'destaque' : 'texto'}
                estilo={estilos.nome}
              >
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
  grande: { flexDirection: 'column', paddingHorizontal: ESPACO.p },
  nome: { flexShrink: 1 },
})
