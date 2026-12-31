import { StyleSheet, View } from 'react-native'
import { Circle, Ellipse, G, Path, Rect, Svg } from 'react-native-svg'

import { Degrades } from './Degrades'
import { Pipa } from './Pipa'
import { DEGRADES_DA_RAPOSA, Raposa } from './Raposa'
import { Brilho, Flor } from './enfeites'

type Lugar = { x: number; y: number; escala: number }

const Nuvem = ({ x, y, escala }: Lugar) => (
  <Path
    opacity={0.85}
    fill="#fff"
    transform={`translate(${x} ${y}) scale(${escala})`}
    d="M0 0Q0-13 20-14Q27-32 54-26C77-85 136-63 143-28Q169-34 181-11Q211-9 208 0Z"
  />
)

const Arvore = ({ x, y, escala }: Lugar) => (
  <G transform={`translate(${x} ${y}) scale(${escala})`}>
    <Path d="M0 30v-64" stroke="#5aa198" strokeWidth={10} />
    <Path
      fill="url(#mata)"
      d="M-38 0Q-52-1-22-32Q-40-34-12-62Q-25-67 0-104Q25-67 12-62Q40-34 22-32Q52-1 38 0Z"
    />
  </G>
)

type PropsDoArbusto = Lugar & { giro: number; cor: string; galhos: string }

const Arbusto = ({ x, y, escala, giro, cor, galhos }: PropsDoArbusto) => (
  <G transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <Path
      fill={cor}
      d="M0 0C-60-2-78-70-19-33C-58-109-3-105 8-45C11-106 73-72 21-27C71-56 74-3 0 0"
    />
    <Path
      fill="none"
      stroke={galhos}
      strokeWidth={4}
      strokeLinecap="round"
      d="M2-1L-35-27M2-1L-10-57M0-1L24-44M1-1L37-20"
    />
  </G>
)

const ARVORES = [
  [128, 249, 0.57],
  [151, 245, 0.75],
  [183, 246, 0.42],
  [727, 235, 1.15],
  [776, 214, 0.68],
  [807, 236, 1.24],
] as const

const TUFOS = Array.from(
  { length: 26 },
  (_, i) => `M${73 + ((i * 137) % 760)} ${330 + ((i * 265) % 38)}l-4-6m6 5 6-7`,
)

const Parque = () => (
  <>
    <G>
      <Circle cx={682} cy={105} r={81} fill="#fff7d3" opacity={0.44} />
      <Circle cx={682} cy={105} r={63} fill="url(#sol)" />
      <G>
        <Nuvem x={626} y={113} escala={1.25} />
        <Nuvem x={13} y={147} escala={0.9} />
        <Nuvem x={354} y={86} escala={0.72} />
        <Nuvem x={86} y={52} escala={0.47} />
      </G>
      <Path
        d="M-20 345Q71 199 234 215C453 243 444 117 620 166Q738 216 864 83V381H0Z"
        fill="#aad6dc"
      />
      <Path
        d="M0 329C92 269 171 235 330 262S534 205 679 202Q786 207 849 154V390H0Z"
        fill="#84d0c5"
      />
      <Path d="M0 366Q120 218 294 284T637 255Q738 198 860 188V390H0Z" fill="#76c9a9" />
      {ARVORES.map(([x, y, k]) => (
        <Arvore key={x} x={x} y={y} escala={k} />
      ))}
    </G>
    <Path d="M-25 369Q215 291 439 298Q617 223 860 274V401H0Z" fill="url(#grama)" />
    <Path d="M695 349Q777 300 845 316V379H494Z" fill="#58ba8c" />
    <G stroke="#e6f9c0" strokeWidth={4} strokeLinecap="round" fill="none">
      {TUFOS.map((d) => (
        <Path key={d} d={d} opacity={0.72} />
      ))}
    </G>
    <Arbusto x={788} y={364} escala={1.31} giro={26} cor="#057e89" galhos="#38a693" />
    <Arbusto x={247} y={350} escala={0.83} giro={-28} cor="#52b89b" galhos="#299a8e" />
    <Arbusto x={728} y={361} escala={0.8} giro={-22} cor="#399d89" galhos="#258e86" />
    <Arbusto x={86} y={362} escala={0.74} giro={-17} cor="#61bb9d" galhos="#4cab99" />
    <Flor x={766} y={286} escala={1.04} />
    <Flor x={796} y={318} escala={0.7} cor="#ffc444" />
    <Flor x={261} y={313} escala={0.87} />
    <Flor x={168} y={322} escala={0.51} cor="#fff5b5" />
    <Flor x={191} y={338} escala={0.82} />
    <G fill="none" stroke="#5897b7" strokeWidth={3} strokeLinecap="round">
      <Path d="M85 93q9-3 15 4 1-10 13-12M490 43q9-3 16 3 2-10 11-11M471 58q7-2 10 2 2-7 8-7" />
    </G>
  </>
)

/**
 * As raposas empinando a pipa no parque. Sem fundo: ponha dentro de `Ceu`. É decorativo e ocupa a
 * largura toda.
 */
export function Cenario() {
  return (
    <View style={estilos.cenario}>
      <Svg width="100%" height="100%" viewBox="0 0 830 370">
        <Degrades nomes={[...DEGRADES_DA_RAPOSA, 'grama', 'agua', 'ouro', 'mata', 'sol']} />
        <Parque />

        <Raposa x={569} y={328} escala={0.94} />
        <Raposa filhote x={398} y={347} escala={0.665} />
        <Path d="M244 75Q218 176 353 257" stroke="#7758ad" strokeWidth={2.5} fill="none" />
        <Pipa />
        <G transform="translate(362 281) rotate(-18)">
          <Path d="M0-27V8" stroke="#824cc7" strokeWidth={10} strokeLinecap="round" />
          <Ellipse cy={2} rx={15} ry={17} fill="#9c4e37" />
          <Rect x={-9} y={-27} width={18} height={19} rx={5} fill="#ffc343" />
          <Path d="M-8-19H8" stroke="white" strokeWidth={4} />
        </G>
        <G>
          <Brilho x={367} y={103} raio={13} />
          <Brilho x={340} y={133} raio={8} />
          <Brilho x={202} y={206} raio={14} cor="#fff6b0" />
          <Brilho x={663} y={208} raio={9} />
          <Brilho x={710} y={198} raio={7} />
        </G>
        <Flor x={324} y={340} escala={0.68} cor="#fff" />
        <Flor x={625} y={326} escala={0.77} cor="#fff" />
        <Flor x={676} y={354} escala={1.05} cor="#ffda64" />
        <Flor x={713} y={324} escala={0.64} />
        <Flor x={108} y={351} escala={0.95} cor="#fee089" />
      </Svg>
    </View>
  )
}

const estilos = StyleSheet.create({ cenario: { width: '100%', aspectRatio: 830 / 370 } })
