import { Defs, LinearGradient, Stop } from 'react-native-svg'

const CORES_DOS_DEGRADES = {
  grama: ['#a5e38f', '#6ec895'],
  agua: ['#5fead7', '#00b5b5', '#108897'],
  ouro: ['#ffdf79', '#ffa222'],
  mata: ['#78d6bb', '#38a8a2'],
  sol: ['#fff8a5', '#ffcb63'],
  amarelo: ['#ffe566', '#ffa328'],
  violeta: ['#ac96ff', '#7152d7'],
  azul: ['#98deff', '#59baf4'],
  nuvem: ['#b7bdfb', '#857ecb'],
  folha: ['#86e59d', '#11ad90'],
  bolha: ['#92d6ff', '#d6f6ff', '#aeadf8'],
  pelo: ['#ffb44c', '#ff8f35', '#f06633'],
  creme: ['#fffef6', '#fff1ca'],
  ruivo: ['#ffae45', '#fa7932', '#ea592d'],
} satisfies Record<string, string[]>

export type Degrade = keyof typeof CORES_DOS_DEGRADES

/** Cada `Svg` só enxerga os próprios degradês, então cada desenho declara os que usa. */
export const Degrades = ({ nomes }: { nomes: readonly Degrade[] }) => (
  <Defs>
    {nomes.map((nome) => (
      <LinearGradient key={nome} id={nome} x1="0" y1="0" x2="0.28" y2="1">
        {CORES_DOS_DEGRADES[nome].map((cor, i, cores) => (
          <Stop key={cor} offset={i / (cores.length - 1)} stopColor={cor} />
        ))}
      </LinearGradient>
    ))}
  </Defs>
)
