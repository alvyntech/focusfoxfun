import ArrowRight from 'lucide-react-native/icons/arrow-right'
import { StyleSheet, View } from 'react-native'
import { Circle, Ellipse, G, Path, Rect, Svg } from 'react-native-svg'

import { Icone } from '@/design-system/Icone'
import { Degrades } from '@/design-system/ilustracoes/Degrades'
import { Figura, type NomeDaFigura } from '@/design-system/ilustracoes/Figura'
import { ESPACO } from '@/design-system/tokens'

const PINGOS = [0, 45, 90, 135, 180, 225, 270, 315]

export const Bolha = ({ estourada }: { estourada: boolean }) => (
  <Svg width={124} height={124} viewBox="0 0 72 72">
    {estourada ? (
      <G stroke="#7bb3df" strokeWidth={3.5} strokeLinecap="round">
        {PINGOS.map((giro) => (
          <Path key={giro} d="M36 19v-8" transform={`rotate(${giro} 36 36)`} />
        ))}
      </G>
    ) : (
      <>
        <Degrades nomes={['bolha']} />
        <Circle cx={36} cy={36} r={33} fill="url(#bolha)" stroke="#7bb3df" strokeWidth={2} />
        <Path
          d="M15 34Q17 17 33 14"
          stroke="white"
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </>
    )}
  </Svg>
)

const BLOCOS = ['#945cff', '#00baba', '#ff9a43']

/** Um bloco sobre o outro. Com zero, os três estão no chão. */
export const Torre = ({ altura }: { altura: number }) => (
  <Svg width={168} height={158} viewBox="0 0 144 136">
    <Rect x={2} y={130} width={140} height={5} rx={2.5} fill="#7bb3df" />
    {BLOCOS.map((cor, i) => {
      const naTorre = i < altura
      if (altura > 0 && !naTorre) return null
      return (
        <Rect
          key={cor}
          x={naTorre ? 50 : 5 + i * 46}
          y={naTorre ? 87 - i * 43 : 87}
          width={42}
          height={42}
          rx={7}
          fill={cor}
        />
      )
    })}
  </Svg>
)

export const FlorFechada = () => (
  <Svg width={150} height={150} viewBox="0 0 72 72">
    <Degrades nomes={['folha']} />
    <Path d="M36 38v29" stroke="#277b70" strokeWidth={4} />
    <Path d="M36 64Q14 65 11 46Q33 44 36 64M36 57Q43 35 61 42Q56 58 36 57" fill="url(#folha)" />
    <Ellipse cx={36} cy={27} rx={9} ry={14} fill="#ff818b" />
    <Path d="M36 13q-9 9-4 27M36 13q9 9 4 27" stroke="#e2606c" strokeWidth={2} fill="none" />
    <Path d="M27 34q1 9 9 9t9-9q-5 4-9 4t-9-4" fill="#277b70" />
  </Svg>
)

/** O vaso fica no mesmo chão enquanto a planta cresce. */
export const Planta = ({ tamanho }: { tamanho: number }) => (
  <View style={estilos.chao}>
    <Figura nome="planta" tamanho={tamanho} />
  </View>
)

type PropsDoSom = { figura: NomeDaFigura; ondas: 'nenhuma' | 'esquerda' | 'direita' | 'duas' }

const Ondas = ({ aparecem, viradas }: { aparecem: boolean; viradas?: boolean }) => (
  <Svg width={40} height={96} viewBox="0 0 40 96">
    {aparecem && (
      <G
        transform={viradas ? 'translate(40 0) scale(-1 1)' : undefined}
        stroke="#8060df"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      >
        <Path d="M8 32q10 16 0 32M22 18q18 30 0 60" />
      </G>
    )}
  </Svg>
)

/** O som em desenho. Está sempre aqui, porque o de verdade só toca se o adulto ligar. */
export const Som = ({ figura, ondas }: PropsDoSom) => (
  <View style={estilos.linha}>
    <Ondas viradas aparecem={ondas === 'esquerda' || ondas === 'duas'} />
    <Figura nome={figura} tamanho={132} />
    <Ondas aparecem={ondas === 'direita' || ondas === 'duas'} />
  </View>
)

export const Sequencia = ({
  figuras: [antes, depois],
}: {
  figuras: [NomeDaFigura, NomeDaFigura]
}) => (
  <View style={estilos.linha}>
    <Figura nome={antes} tamanho={92} />
    <Icone desenho={ArrowRight} tamanho={28} />
    <Figura nome={depois} tamanho={92} />
  </View>
)

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: ESPACO.p },
  chao: { height: 150, justifyContent: 'flex-end' },
})
