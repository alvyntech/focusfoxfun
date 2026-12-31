import type { ReactNode } from 'react'
import { Circle, Ellipse, G, Path, Rect, Svg } from 'react-native-svg'

import { Degrades } from './Degrades'
import { DEGRADES_DA_RAPOSA, RostoDaRaposa } from './Raposa'
import { Brilho, Flor } from './enfeites'

const RAIOS_DO_SOL = Array.from({ length: 10 }, (_, i) => i * 36)
const BOLHAS = [
  [24, 44, 20],
  [51, 20, 13],
  [58, 52, 9],
] as const

// Inclui todas as artes do conteúdo (`ARTES`, em src/domain/conteudo.ts). `pipa` é o símbolo da marca.
const DESENHOS = {
  sono: (
    <>
      <Degrades nomes={['violeta']} />
      <Path d="M35 8C15 27 36 64 65 45A30 30 0 1 1 35 8" fill="url(#violeta)" />
      <Path
        d="M19 40q4 7 10 2"
        fill="none"
        stroke="#573895"
        strokeWidth={3.7}
        strokeLinecap="round"
      />
      <Brilho x={48} y={20} raio={13} cor="#ffba34" />
      <Brilho x={62} y={33} raio={6} cor="#ffc74e" />
    </>
  ),
  refeicao: (
    <>
      <Degrades nomes={['amarelo']} />
      <G transform="rotate(33 48 27)">
        <Ellipse cx={48} cy={16} rx={9} ry={12} fill="#f68943" />
        <Rect x={45} y={20} width={6} height={26} fill="#f68943" />
      </G>
      <Rect x={19} y={57} width={33} height={6} rx={3} fill="#ef8144" />
      <Ellipse cx={34} cy={32} rx={28} ry={6} fill="#ffbf55" />
      <Path d="M5 32H64Q60 60 34 60T5 32" fill="url(#amarelo)" />
      <Path d="M10 39q25 6 49 0" stroke="white" strokeWidth={4} opacity={0.9} fill="none" />
      <Path
        d="M14 24q-6-4 0-14m10 14q-6-4 0-14"
        stroke="#ef9944"
        strokeLinecap="round"
        fill="none"
        strokeWidth={3}
      />
    </>
  ),
  banheiro: (
    <>
      <Degrades nomes={['azul']} />
      <Path d="M13 44h42l5 17H15q-5 0-4-5Z" fill="#2da4c9" />
      <Path d="M10 14a8 8 0 0 1 16 0v17h38q1 27-35 24Q9 54 10 14" fill="url(#azul)" />
      <Rect x={22} y={27} width={45} height={9} rx={4.5} fill="#1487b8" />
      <Path
        d="M18 15v12m14 15h14"
        stroke="white"
        opacity={0.78}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
    </>
  ),
  chuva: (
    <>
      <Degrades nomes={['nuvem']} />
      <Path
        d="M15 44C-1 43 1 21 16 20Q22-2 45 11Q50 14 51 22C70 18 73 43 55 44Z"
        fill="url(#nuvem)"
      />
      <Path
        d="M25 51l-4 8m16-8-5 12m17-12-4 8"
        stroke="#5e83dc"
        strokeWidth={5}
        strokeLinecap="round"
      />
    </>
  ),
  sol: (
    <>
      <Degrades nomes={['amarelo']} />
      {RAIOS_DO_SOL.map((giro) => (
        <Path
          key={giro}
          d="M36 5v5"
          transform={`rotate(${giro} 36 36)`}
          stroke="#ffab29"
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}
      <Circle cx={36} cy={36} r={20} fill="url(#amarelo)" />
      <G stroke="#844229" strokeLinecap="round" fill="none" strokeWidth={3}>
        <Path d="M28 32v2m15-2v2m-12 7q5 6 10 0" />
      </G>
    </>
  ),
  bola: (
    <>
      <Circle cx={36} cy={36} r={30} fill="#ff7363" />
      <Path d="M9 24Q44 39 55 60Q33 76 9 50ZM15 15Q31-2 51 10L28 35Z" fill="#ffd25e" />
      <Path d="M51 10Q62 17 65 29L29 35Z" fill="#5bdaca" />
      <Path d="M29 35Q54 31 66 38Q66 52 57 58Z" fill="#fff5cd" />
      <Circle cx={30} cy={35} r={8} fill="#fff" />
      <Path
        d="M17 20q6-8 15-8"
        stroke="#fff"
        strokeWidth={5}
        opacity={0.64}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  livro: (
    <>
      <Path fill="#6748dc" d="M4 16Q24 14 36 23Q53 14 68 16V60Q51 58 36 67Q23 58 4 60Z" />
      <Path fill="#fff" d="M9 11Q22 8 36 18Q52 7 63 11V54Q51 53 36 62Q24 54 9 54Z" />
      <Path d="M36 18V62M15 33l14 4M15 42l14 4M43 45l14-4" stroke="#d4c8ff" strokeWidth={3} />
      <Path d="M47 12v24l5-4 5 2V10Z" fill="#ff9952" />
    </>
  ),
  blocos: (
    <>
      <Degrades nomes={['violeta']} />
      <Rect x={5} y={37} width={29} height={28} rx={5} fill="#ff8a46" />
      <Rect x={38} y={37} width={29} height={28} rx={5} fill="#00baaf" />
      <Path d="M12 30 32 7q4-5 8 0l20 23q3 4-2 4H14q-6 0-2-4" fill="url(#violeta)" />
      <Circle cx={19} cy={51} r={6} fill="#ffd370" />
      <Path d="M47 45h12v12H47Z" fill="#9cf2dc" />
    </>
  ),
  bolhas: (
    <>
      <Degrades nomes={['bolha']} />
      {BOLHAS.map(([x, y, r]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill="url(#bolha)" stroke="#7bb3df" strokeWidth={1.8} />
          <Path
            d={`M${x - r * 0.65} ${y}q1 -${r * 0.6} ${r * 0.65} -${r * 0.65}`}
            stroke="white"
            fill="none"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </G>
      ))}
    </>
  ),
  flor: (
    <>
      <Degrades nomes={['folha']} />
      <Path d="M36 38v29" stroke="#277b70" strokeWidth={4} />
      <Path d="M36 64Q14 65 11 46Q33 44 36 64M36 57Q43 35 61 42Q56 58 36 57" fill="url(#folha)" />
      <Flor x={36} y={26} escala={1.61} cor="#ff818b" />
    </>
  ),
  planta: (
    <>
      <Degrades nomes={['folha']} />
      <Path d="M35 50V26" stroke="#278e6a" strokeWidth={4} />
      <Path d="M33 39Q6 39 6 14Q35 14 33 39M35 30Q35 7 64 5Q60 31 35 30" fill="url(#folha)" />
      <Path d="M15 44h41l-6 23H21Z" fill="#eb754a" />
      <Rect x={11} y={40} width={48} height={9} rx={4} fill="#ffa254" />
    </>
  ),
  papel: (
    <>
      <G transform="rotate(-9 34 36)">
        <Rect width={49} height={56} x={9} y={9} rx={7} fill="#8e6cec" />
        <Rect width={40} height={47} x={14} y={13} rx={4} fill="#fff" />
        <Rect width={21} height={11} x={23} y={4} rx={4} fill="#26c4b1" />
        <Path
          d="M22 26h24m-24 9h19m-19 9h11"
          fill="none"
          stroke="#baa6f9"
          strokeLinecap="round"
          strokeWidth={3}
        />
      </G>
      <Path d="m39 60 1-10 20-22 8 8-20 22Z" fill="#ffba3b" />
    </>
  ),
  raposa: (
    <>
      <Degrades nomes={DEGRADES_DA_RAPOSA} />
      <G transform="translate(36 42) scale(.31)">
        <RostoDaRaposa filhote />
      </G>
    </>
  ),
  estrela: (
    <>
      <Degrades nomes={['amarelo']} />
      <Path
        d="m36 3q3 0 12 19l19 4q6 1-9 15l-5 5 3 18q1 5-19-6L19 67q-5 0 0-21L5 31q-4-5 19-8Q32 4 36 3Z"
        fill="url(#amarelo)"
      />
      <Path
        d="M24 34v2m22-2v2m-14 6q5 5 9 0"
        fill="none"
        stroke="#7a4829"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
    </>
  ),
  tambor: (
    <>
      <Ellipse cx={36} cy={55} rx={28} ry={9} fill="#7051ce" />
      <Rect x={8} y={27} width={56} height={28} fill="#a287ff" />
      <Path d="M10 29 22 54 36 29 51 54 62 28" fill="none" stroke="#ede4ff" strokeWidth={4} />
      <Ellipse cx={36} cy={27} rx={29} ry={10} fill="#ffecb5" stroke="#f6a639" strokeWidth={4} />
      <Path d="m8 5 21 17M64 5 43 22" stroke="#995126" strokeWidth={4} strokeLinecap="round" />
      <Circle cx={29} cy={22} r={6} fill="#ff8361" />
      <Circle cx={43} cy={22} r={6} fill="#ff8361" />
    </>
  ),
  musica: (
    <>
      <Path d="M23 55V19l35-9v38" stroke="#8060df" fill="none" strokeWidth={7} />
      <Path d="M22 25 58 16" stroke="#8060df" strokeWidth={8} />
      <Ellipse cx={15} cy={55} rx={12} ry={9} fill="#8060df" />
      <Ellipse cx={50} cy={48} rx={12} ry={9} fill="#8060df" />
      <Brilho x={10} y={13} raio={9} cor="#ffb524" />
    </>
  ),
  pipa: (
    <G transform={`scale(${72 / 1024})`}>
      <G>
        <Path
          d="M423 678C382 757 289 751 209 707C101 649 85 529 174 514C287 494 297 760 77 899"
          stroke="#5227C9"
          strokeWidth={45}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          fill="#FF7A1A"
          d="M204 750 164 675Q150 648 174 640L275 612Q299 605 294 632L275 718L310 797Q320 820 296 826L197 852Q169 858 176 833Z"
        />
      </G>
      <G transform="rotate(24 625 333)">
        <Path
          fill="#6C3BFF"
          d="M606 29Q592 32 580 43L276 300Q255 320 271 340L596 748Q604 758 606 758V393H565a88 88 0 1 1 0-97h41Z"
        />
        <Path
          fill="#00C2D1"
          d="M644 29Q658 32 670 43L974 300Q995 320 979 340L654 748Q646 758 644 758V362H542a53 53 0 1 1 0-35h102Z"
        />
        <Path fill="#4924B8" d="M271 340 421 357Q426 374 438 390L578 725Z" />
        <Path fill="#009DBB" d="M644 711 825 335 979 340 654 748 644 758Z" />
      </G>
    </G>
  ),
} satisfies Record<string, ReactNode>

export type NomeDaFigura = keyof typeof DESENHOS

export const FIGURAS = Object.keys(DESENHOS) as NomeDaFigura[]

/** Um desenho pequeno, para acompanhar um texto. É decorativo: o texto ao lado diz o mesmo. */
export function Figura({ nome, tamanho = 48 }: { nome: NomeDaFigura; tamanho?: number }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 72 72">
      {DESENHOS[nome]}
    </Svg>
  )
}
