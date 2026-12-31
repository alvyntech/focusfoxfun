import type { ReactNode } from 'react'

import { Figura } from '@/design-system/ilustracoes/Figura'
import type { Brincadeira } from '@/domain/conteudo'
import type { NomeDoSom } from '../som/useSons'
import { FlorFechada, Planta, Sequencia, Som, Torre } from './desenhos'
import { Escolher } from './Escolher'
import { Estourar } from './Estourar'
import { Mover } from './Mover'
import { Mudar, type Cena } from './Mudar'

/** Um desenho para cada palavra, na mesma ordem. Um teste confere se nenhuma palavra sobra ou falta. */
const cenas = (palavras: readonly string[], ...desenhos: readonly ReactNode[]): Cena[] =>
  desenhos.map((desenho, i) => ({ desenho, legenda: palavras[i]! }))

/** Um som para cada cena, na mesma ordem. `null` é uma cena em silêncio. */
const comSons = (lista: Cena[], ...sons: readonly (NomeDoSom | null)[]): Cena[] =>
  lista.map((cena, i) => (sons[i] ? { ...cena, som: sons[i] } : cena))

/**
 * O que cada brincadeira faz ao toque, pelo `id` do catálogo. São quatro interações: estourar, mudar, mover e
 * escolher. Nenhuma conta, acerta, erra ou termina: quem passa para a próxima é o adulto.
 *
 * As palavras vêm do catálogo, e não de src/locales/, para que mudar uma delas reabra a revisão.
 */
const PROPOSTAS: Record<string, (palavras: readonly string[], convite: string) => ReactNode> = {
  bolhas: ([bolha, inteira, estourada]) => (
    <Estourar nome={bolha!} inteira={inteira!} estourada={estourada!} />
  ),

  'uma-torre-a-dois': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(
        palavras,
        <Torre altura={0} />,
        <Torre altura={1} />,
        <Torre altura={2} />,
        <Torre altura={3} />,
      )}
    />
  ),

  'flor-que-se-abre': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(palavras, <FlorFechada />, <Figura nome="flor" tamanho={150} />)}
    />
  ),

  'bola-vai-e-vem': ([deUmLado, doOutro], convite) => (
    <Mover
      convite={convite}
      desenho={<Figura nome="bola" tamanho={112} />}
      lugares={[
        { x: -72, y: 0, giro: -90, legenda: deUmLado! },
        { x: 72, y: 0, giro: 90, legenda: doOutro! },
      ]}
    />
  ),

  'cade-a-raposa': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(
        palavras,
        <Figura nome="raposa" tamanho={150} />,
        <Figura nome="planta" tamanho={150} />,
      )}
    />
  ),

  'nosso-tambor': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={comSons(
        cenas(
          palavras,
          <Som figura="tambor" ondas="nenhuma" />,
          <Som figura="tambor" ondas="esquerda" />,
          <Som figura="tambor" ondas="direita" />,
        ),
        null,
        'tamborUmaMao',
        'tamborOutraMao',
      )}
      // Depois do primeiro toque, todo toque é uma batida.
      voltaPara={1}
    />
  ),

  'bola-ou-livro': ([bola, livro]) => (
    <Escolher
      opcoes={[
        { figura: 'bola', nome: bola! },
        { figura: 'livro', nome: livro! },
      ]}
    />
  ),

  'sol-e-chuva': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(
        palavras,
        <Figura nome="sol" tamanho={150} />,
        <Figura nome="chuva" tamanho={150} />,
      )}
    />
  ),

  'pequeno-jardim': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(
        palavras,
        <Planta tamanho={64} />,
        <Planta tamanho={104} />,
        <Planta tamanho={150} />,
      )}
    />
  ),

  'voa-pipa': ([embaixo, emCima], convite) => (
    <Mover
      convite={convite}
      desenho={<Figura nome="pipa" tamanho={112} />}
      lugares={[
        { x: -30, y: 28, giro: -14, legenda: embaixo! },
        { x: 30, y: -28, giro: 8, legenda: emCima! },
      ]}
    />
  ),

  'um-som-uma-pausa': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={comSons(
        cenas(
          palavras,
          <Som figura="musica" ondas="nenhuma" />,
          <Som figura="musica" ondas="duas" />,
        ),
        null,
        'nota',
      )}
    />
  ),

  'antes-e-depois': (palavras, convite) => (
    <Mudar
      convite={convite}
      cenas={cenas(
        palavras,
        <Sequencia figuras={['refeicao', 'livro']} />,
        <Sequencia figuras={['livro', 'refeicao']} />,
      )}
    />
  ),
}

/** O quadro em que a criança toca. Uma brincadeira nova no catálogo precisa de uma entrada em `PROPOSTAS`. */
export function Brincar({ brincadeira }: { brincadeira: Brincadeira }) {
  const proposta = PROPOSTAS[brincadeira.id]
  return proposta ? (
    proposta(brincadeira.palavrasDoQuadro, brincadeira.convite)
  ) : (
    <Figura nome={brincadeira.arte} tamanho={150} />
  )
}
