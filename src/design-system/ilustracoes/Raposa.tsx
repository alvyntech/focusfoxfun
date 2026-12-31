import { Circle, Ellipse, G, Path } from 'react-native-svg'

/** Os degradês que as raposas usam. Quem as desenha põe estes nomes em `Degrades`. */
export const DEGRADES_DA_RAPOSA = ['pelo', 'creme', 'ruivo'] as const

type Props = { filhote?: boolean }

const Orelha = () => (
  <G>
    <Path d="M-84-12Q-110-119-92-118Q-64-120-22-58Z" fill="url(#ruivo)" />
    <Path d="M-91-84Q-92-97-88-100Q-80-104-49-61L-80-39Z" fill="#9d3e3d" />
    <Path d="M-82 -41Q-94-56-90-72L-80-64 -81-80Q-64-76-54-57" fill="#ffc99d" />
  </G>
)

const Olho = ({ x, filhote }: Props & { x: number }) =>
  filhote ? (
    <G>
      <Ellipse cx={x} cy={4} rx={10} ry={13} fill="#3f233c" />
      <Circle cx={x - 3} cy={-1} r={4.2} fill="#fff" />
    </G>
  ) : (
    <Path
      d={`M${x - 12} 5q11-18 24-1`}
      fill="none"
      stroke="#512636"
      strokeWidth={7.5}
      strokeLinecap="round"
    />
  )

export const RostoDaRaposa = ({ filhote = false }: Props) => (
  <G>
    <Orelha />
    <G transform="scale(-1 1)">
      <Orelha />
    </G>
    <Path
      fill="url(#pelo)"
      d="M-90-6C-89-61-30-85 14-70Q48-69 75-33Q86-22 92-2L107 9 98 13 103 25Q72 73-2 73Q-86 69-103 23L-97 18-110 7Z"
    />
    <Path fill="#ff9437" d="M-29-66Q-29-84-52-89Q-22-97-7-80Q-13-92-2-97Q-1-85 23-71Z" />
    <Path
      fill="url(#creme)"
      d="M-99-2Q-98-8-82-7Q-54-6-36 19Q-27 29-22 21Q0-4 19 19Q28 31 38 18Q68-17 99-3L107 9 99 13 103 24Q73 72-2 73Q-81 69-103 23L-97 18-110 7Z"
    />
    <G fill="#ffd89c">
      <Path d="M-53-21q-1-11 12-11t4 8Z" />
      <Path d="M53-21q1-11-12-11t-4 8Z" />
    </G>
    <Olho x={-43} filhote={filhote} />
    <Olho x={43} filhote={filhote} />
    <Ellipse fill="#ff9880" opacity={0.72} cx={-65} cy={24} rx={14} ry={7} />
    <Ellipse fill="#ff9880" opacity={0.72} cx={65} cy={24} rx={14} ry={7} />
    <Path d="M-11 15Q-15 7 0 8Q17 7 12 15Q-1 33-11 15" fill="#3b2539" />
    <Path
      d="M0 22v6m-16 2q8 9 16-2 9 12 17 1"
      stroke="#653040"
      fill="none"
      strokeWidth={3.6}
      strokeLinecap="round"
    />
  </G>
)

const Rabo = () => (
  <G>
    <Path d="M41-12C89 14 188-18 146-132Q128-154 126-123C116-63 29-114 41-12" fill="url(#ruivo)" />
    <Path
      d="M145-51Q170-88 146-135Q129-156 126-125Q123-102 97-93L113-85 109-75 129-75 126-62Z"
      fill="url(#creme)"
    />
    <Path
      d="M130-110Q127-93 115-92"
      stroke="#fff"
      strokeWidth={6}
      strokeLinecap="round"
      fill="none"
    />
  </G>
)

type PropsDaRaposa = Props & { x: number; y: number; escala: number }

/** A raposa sentada, vista de frente. `x` e `y` são o chão, no meio dela. Os olhos do filhote são abertos. */
export const Raposa = ({ x, y, escala, filhote = false }: PropsDaRaposa) => (
  <G transform={`translate(${x} ${y}) scale(${escala})`}>
    <Ellipse cy={-1} rx={103} ry={16} fill="#37796f" opacity={0.25} />
    <G transform={`scale(${filhote ? -1 : 1} 1)`}>
      <Rabo />
    </G>
    <Path fill="url(#ruivo)" d="M-57-9C-95-54-54-149-10-151Q77-151 72-39Q72 3 0 2Z" />
    <Path fill="url(#creme)" d="M-36-86L-1-118 33-110Q54-89 30-36L27-27 18-32Q-13-9-35-42Z" />
    <Path
      fill="url(#pelo)"
      d="M-49-80Q-24-81-22-43L-20-14Q-35 5-54-16ZM25-36Q31-83 50-78Q61-76 55-20L53-12 26-10Z"
    />
    <Path
      fill="#9d473c"
      d="M-56-21Q-35-26-20-16L-18-4Q-40 6-65-2Q-69-14-56-21M26-17Q47-25 57-20Q73-11 65-1Q45 7 22-3Z"
    />
    <Path
      d="M-48-92Q-55-78-65-80M50-93Q58-79 66-87"
      stroke="#e56b32"
      strokeWidth={6}
      strokeLinecap="round"
      fill="none"
    />
    <G transform={`translate(${filhote ? 0 : -9} -160) rotate(${filhote ? -9 : -7})`}>
      <RostoDaRaposa filhote={filhote} />
    </G>
    <Path
      d="M-59-102Q-12-76 58-105L49-86Q7-65-54-84Z"
      fill={`url(#${filhote ? 'ouro' : 'agua'})`}
    />
    <Path d="M31-85Q63-86 84-56L67-44Q36-61 31-85" fill={filhote ? '#fdab25' : '#009aa5'} />
    <Circle cx={38} cy={-90} r={13} fill={filhote ? '#ffd550' : '#00c2bd'} />
  </G>
)
