import { Circle, G, Path } from 'react-native-svg'

/** A pipa do cenário, com a rabiola. O símbolo da marca é a figura `pipa`. */
export const Pipa = () => (
  <G transform="translate(240 91) rotate(21)">
    <G>
      <Path
        d="M0 83C-38 151-121 34-161 102S-201 214-282 200"
        fill="none"
        stroke="#6166bc"
        strokeLinecap="round"
        strokeWidth={3.3}
      />
      <Path d="M-65 97L-55 69-37 110-21 79Z" fill="#ff815e" />
      <Path d="M-125 74l20 20-1-31-22 29Z" fill="#ffc33b" />
      <Path
        d="M0-80-81-15 0 86 81-15Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path d="M-1-80-81-16-1-16Z" fill="#8856ff" />
      <Path d="M1-80 81-16 1-16Z" fill="#17d4d2" />
      <Path d="M-1 86-81-14-1-14Z" fill="#5b29d5" />
      <Path d="M1 86 81-14 1-14Z" fill="#00b2c9" />
      <Circle cy={-15} r={9} fill="white" />
    </G>
  </G>
)
