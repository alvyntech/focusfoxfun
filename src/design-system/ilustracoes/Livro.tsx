import { Ellipse, G, Path, Svg } from 'react-native-svg'

import { Degrades } from './Degrades'
import { Brilho } from './enfeites'

/** O livro aberto com um broto, das microaulas. É decorativo. */
export function Livro({ largura = 170 }: { largura?: number }) {
  return (
    <Svg width={largura} height={(largura * 166) / 220} viewBox="0 0 220 166">
      <Degrades nomes={['folha']} />
      <Ellipse cx={110} cy={149} rx={91} ry={9} fill="#d2c5fb" />
      <G transform="rotate(-8 110 93)">
        <Path
          d="M24 73Q51 56 106 83Q159 52 198 71L206 139Q162 126 108 151Q47 131 15 138Z"
          fill="#5231b6"
        />
        <Path
          d="M18 66Q56 55 106 76Q165 50 198 60L205 131Q159 122 108 147Q54 124 14 133Z"
          fill="#9268fd"
        />
        <Path
          d="M27 60Q74 51 106 77Q151 47 191 55L199 124Q146 117 109 142Q67 116 22 126Z"
          fill="#ddd4ff"
        />
        <Path d="M31 49Q83 47 106 77L109 138Q63 112 24 118Z" fill="#fffef8" />
        <Path d="M106 77Q154 46 187 46L196 116Q151 110 109 138Z" fill="#fffbef" />
        <G stroke="#dfd6fd" strokeWidth={4} strokeLinecap="round" fill="none">
          <Path d="M47 82q20 0 38 10M44 94q25 1 43 10M131 98q14-9 39-10M133 109q18-8 40-8" />
        </G>
        <Path d="M49 119l23 2-8 31-9-11-12 7Z" fill="#ff8550" />
      </G>
      <G>
        <Path
          d="M109 78Q99 41 120 20"
          stroke="#278e75"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M106 63Q73 63 65 26Q100 24 106 63M108 48Q99 8 141 4Q144 34 108 48"
          fill="url(#folha)"
        />
      </G>
      <Brilho x={54} y={26} raio={13} cor="#ffb736" />
      <Brilho x={171} y={29} raio={15} cor="#ffb736" />
      <Brilho x={192} y={15} raio={7} cor="white" />
      <Brilho x={17} y={40} raio={6} cor="white" />
    </Svg>
  )
}
