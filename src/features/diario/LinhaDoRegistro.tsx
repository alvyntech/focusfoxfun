import Pencil from 'lucide-react-native/icons/pencil'
import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icone } from '@/design-system/Icone'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import type { Data } from '@/domain/data'
import { detalhesPorExtenso, type Registro } from '@/domain/registro'
import { useTextos } from '@/features/idioma/useTextos'
import { FIGURA_DO_TEMA } from './figuras'
import { useMomento } from './useMomento'

type Props = { registro: Registro; hoje: Data; aoAbrir: (id: string) => void }

/** Um registro na lista. O leitor de tela lê a linha de uma vez, e o toque abre para editar. */
export const LinhaDoRegistro = memo(function LinhaDoRegistro({ registro, hoje, aoAbrir }: Props) {
  const cores = useCores()
  const { grande } = useLetra()
  const { registro: textos, diario } = useTextos()
  const momento = useMomento()
  const detalhes = detalhesPorExtenso(registro, textos.detalhes).join(' · ')

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={diario.abrir}
      onPress={() => aoAbrir(registro.id)}
      style={({ pressed }) => [
        estilos.linha,
        grande && estilos.emColuna,
        {
          backgroundColor: pressed ? cores.destaqueSuave : cores.cartao,
          borderColor: cores.linha,
        },
      ]}
    >
      <Figura nome={FIGURA_DO_TEMA[registro.tema]} tamanho={40} />
      <View style={[estilos.textos, !grande && estilos.aoLado]}>
        <Texto variante="rotulo">{textos.temas[registro.tema]}</Texto>
        <Texto variante="apoio" cor="textoSecundario">
          {momento(registro, hoje)}
        </Texto>
        {detalhes !== '' && <Texto variante="apoio">{detalhes}</Texto>}
        {registro.observacao && <Texto variante="apoio">{registro.observacao}</Texto>}
      </View>
      <Icone desenho={Pencil} cor="contorno" tamanho={18} />
    </Pressable>
  )
})

const estilos = StyleSheet.create({
  linha: {
    minHeight: TOQUE_MINIMO,
    minWidth: TOQUE_MINIMO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACO.m,
    padding: ESPACO.m,
    borderWidth: 1,
    borderRadius: RAIO.cartao,
  },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  textos: { gap: ESPACO.pp },
  aoLado: { flex: 1 },
})
