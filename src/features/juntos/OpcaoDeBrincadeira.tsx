import { Pressable, StyleSheet, View } from 'react-native'

import { Figura } from '@/design-system/ilustracoes/Figura'
import { paraOLeitor } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import type { Brincadeira } from '@/domain/conteudo'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  brincadeira: Brincadeira
  /** De 1 a 3 quando está escolhida; 0 quando não está. */
  posicao: number
  /** O adulto tentou escolher esta com as três vagas ocupadas. */
  semVaga: boolean
  aoTocar: () => void
}

/** Uma linha do catálogo, para o adulto pôr na sessão ou tirar dela. */
export function OpcaoDeBrincadeira({ brincadeira, posicao, semVaga, aoTocar }: Props) {
  const cores = useCores()
  const { grande } = useLetra()
  const { juntos } = useTextos()
  const { arte, titulo } = brincadeira
  const escolhida = posicao > 0

  return (
    <View style={estilos.tudo}>
      <Pressable
        {...paraOLeitor(true, escolhida)}
        accessibilityLabel={escolhida ? juntos.naOrdem(titulo, posicao) : titulo}
        onPress={aoTocar}
        style={({ pressed }) => [
          estilos.opcao,
          grande && estilos.emColuna,
          {
            backgroundColor: escolhida || pressed ? cores.destaqueSuave : cores.cartao,
            borderColor: escolhida ? cores.destaque : cores.contorno,
          },
        ]}
      >
        <Figura nome={arte} tamanho={44} />
        <Texto
          variante={escolhida ? 'rotulo' : 'corpo'}
          cor={escolhida ? 'destaque' : 'texto'}
          estilo={!grande && estilos.titulo}
        >
          {titulo}
        </Texto>
        {escolhida && (
          <Texto variante="secao" cor="destaque" estilo={estilos.posicao}>
            {posicao}
          </Texto>
        )}
      </Pressable>
      {semVaga && <MensagemDeErro texto={juntos.jaSaoTres} />}
    </View>
  )
}

const estilos = StyleSheet.create({
  tudo: { gap: ESPACO.pp },
  opcao: {
    minHeight: TOQUE_MINIMO,
    minWidth: TOQUE_MINIMO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACO.m,
    paddingVertical: ESPACO.p,
    paddingHorizontal: ESPACO.m,
    borderWidth: 1,
    borderRadius: RAIO.campo,
  },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  titulo: { flex: 1 },
  posicao: { flexShrink: 1 },
})
