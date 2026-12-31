import { Pressable, StyleSheet, View } from 'react-native'

import { Figura } from '@/design-system/ilustracoes/Figura'
import { Texto } from '@/design-system/Texto'
import { ESPACO, RAIO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import { TEMAS_DO_DIARIO, type TemaDoDiario } from '@/domain/registro'
import { useTextos } from '@/features/idioma/useTextos'
import { FIGURA_DO_TEMA } from './figuras'

/** Cabe “Alimentação”, a palavra mais longa, com a letra no tamanho normal. */
const LARGURA = 100

/** O primeiro dos dois toques de um registro. */
export function BotoesDosTemas({ aoEscolher }: { aoEscolher: (tema: TemaDoDiario) => void }) {
  const cores = useCores()
  const { registro } = useTextos()
  const { escala } = useLetra()

  return (
    <View style={estilos.temas}>
      {TEMAS_DO_DIARIO.map((tema) => (
        <Pressable
          key={tema}
          accessibilityRole="button"
          onPress={() => aoEscolher(tema)}
          style={({ pressed }) => [
            estilos.tema,
            {
              minWidth: LARGURA * escala,
              backgroundColor: pressed ? cores.destaqueSuave : cores.suave,
            },
          ]}
        >
          <Figura nome={FIGURA_DO_TEMA[tema]} />
          <Texto variante="rotulo" estilo={estilos.nome}>
            {registro.temas[tema]}
          </Texto>
        </Pressable>
      ))}
    </View>
  )
}

const estilos = StyleSheet.create({
  temas: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO.p },
  tema: {
    minHeight: TOQUE_MINIMO,
    maxWidth: '100%',
    flexGrow: 1,
    flexBasis: 0,
    alignItems: 'center',
    gap: ESPACO.pp,
    paddingVertical: ESPACO.p,
    paddingHorizontal: ESPACO.pp,
    borderRadius: RAIO.campo,
  },
  nome: { textAlign: 'center' },
})
