import { Circle, Ellipse, G, Path } from 'react-native-svg'

const PETALAS = [0, 72, 144, 216, 288]

type PropsDaFlor = { x: number; y: number; escala: number; cor?: string }

export const Flor = ({ x, y, escala, cor = '#fff' }: PropsDaFlor) => (
  <G transform={`translate(${x} ${y}) rotate(22) scale(${escala})`} fill={cor}>
    {PETALAS.map((giro) => (
      <Ellipse key={giro} rx={5.3} ry={8} cy={-7} transform={`rotate(${giro})`} />
    ))}
    <Circle r={5} fill="#ffba39" />
  </G>
)

type PropsDoBrilho = { x: number; y: number; raio: number; cor?: string }

export const Brilho = ({ x, y, raio, cor = '#fff' }: PropsDoBrilho) => (
  <Path
    fill={cor}
    transform={`translate(${x} ${y}) scale(${raio / 12})`}
    d="M-12 0Q-1-1 0-12Q2-1 12 0Q2 1 0 12Q-1 1-12 0Z"
  />
)
