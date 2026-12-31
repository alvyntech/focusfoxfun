import type { ReactNode } from 'react'

import { Figura } from '@/design-system/ilustracoes/Figura'
import type { Brincadeira } from '@/domain/conteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { FlorFechada, Planta, Sequencia, Som, Torre } from './desenhos'
import { Escolher } from './Escolher'
import { Estourar } from './Estourar'
import { Mover } from './Mover'
import { Mudar } from './Mudar'

type Textos = ReturnType<typeof useTextos>['sessao']['brincar']

/**
 * O que cada brincadeira faz ao toque, pelo `id` do catálogo. São quatro interações: estourar, mudar, mover e
 * escolher. Nenhuma conta, acerta, erra ou termina: quem passa para a próxima é o adulto.
 */
const PROPOSTAS: Record<string, (textos: Textos, convite: string) => ReactNode> = {
  bolhas: ({ bolha }) => (
    <Estourar nome={bolha.nome} inteira={bolha.inteira} estourada={bolha.estourada} />
  ),

  'uma-torre-a-dois': ({ torre }, convite) => (
    <Mudar
      convite={convite}
      cenas={[torre.noChao, torre.um, torre.dois, torre.tres].map((legenda, altura) => ({
        desenho: <Torre altura={altura} />,
        legenda,
      }))}
    />
  ),

  'flor-que-se-abre': ({ flor }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <FlorFechada />, legenda: flor.fechada },
        { desenho: <Figura nome="flor" tamanho={150} />, legenda: flor.aberta },
      ]}
    />
  ),

  'bola-vai-e-vem': ({ bola }, convite) => (
    <Mover
      convite={convite}
      desenho={<Figura nome="bola" tamanho={112} />}
      lugares={[
        { x: -72, y: 0, giro: -90, legenda: bola.deUmLado },
        { x: 72, y: 0, giro: 90, legenda: bola.doOutro },
      ]}
    />
  ),

  'cade-a-raposa': ({ raposa }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Figura nome="raposa" tamanho={150} />, legenda: raposa.aVista },
        { desenho: <Figura nome="planta" tamanho={150} />, legenda: raposa.escondida },
      ]}
    />
  ),

  'nosso-tambor': ({ tambor }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Som figura="tambor" ondas="nenhuma" />, legenda: tambor.silencio },
        {
          desenho: <Som figura="tambor" ondas="esquerda" />,
          legenda: tambor.umaMao,
          som: 'tamborUmaMao',
        },
        {
          desenho: <Som figura="tambor" ondas="direita" />,
          legenda: tambor.outraMao,
          som: 'tamborOutraMao',
        },
      ]}
      // Depois do primeiro toque, todo toque é uma batida.
      voltaPara={1}
    />
  ),

  'bola-ou-livro': ({ figuras }) => (
    <Escolher
      opcoes={[
        { figura: 'bola', nome: figuras.bola },
        { figura: 'livro', nome: figuras.livro },
      ]}
    />
  ),

  'sol-e-chuva': ({ tempo }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Figura nome="sol" tamanho={150} />, legenda: tempo.sol },
        { desenho: <Figura nome="chuva" tamanho={150} />, legenda: tempo.chuva },
      ]}
    />
  ),

  'pequeno-jardim': ({ jardim }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Planta tamanho={64} />, legenda: jardim.broto },
        { desenho: <Planta tamanho={104} />, legenda: jardim.crescendo },
        { desenho: <Planta tamanho={150} />, legenda: jardim.planta },
      ]}
    />
  ),

  'voa-pipa': ({ pipa }, convite) => (
    <Mover
      convite={convite}
      desenho={<Figura nome="pipa" tamanho={112} />}
      lugares={[
        { x: -30, y: 28, giro: -14, legenda: pipa.embaixo },
        { x: 30, y: -28, giro: 8, legenda: pipa.emCima },
      ]}
    />
  ),

  'um-som-uma-pausa': ({ musica }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Som figura="musica" ondas="nenhuma" />, legenda: musica.pausa },
        { desenho: <Som figura="musica" ondas="duas" />, legenda: musica.som, som: 'nota' },
      ]}
    />
  ),

  'antes-e-depois': ({ ordem }, convite) => (
    <Mudar
      convite={convite}
      cenas={[
        { desenho: <Sequencia figuras={['refeicao', 'livro']} />, legenda: ordem.lanche },
        { desenho: <Sequencia figuras={['livro', 'refeicao']} />, legenda: ordem.livro },
      ]}
    />
  ),
}

/** O quadro em que a criança toca. Uma brincadeira nova no catálogo precisa de uma entrada em `PROPOSTAS`. */
export function Brincar({ brincadeira }: { brincadeira: Brincadeira }) {
  const textos = useTextos().sessao.brincar
  const proposta = PROPOSTAS[brincadeira.id]
  return proposta ? (
    proposta(textos, brincadeira.convite)
  ) : (
    <Figura nome={brincadeira.arte} tamanho={150} />
  )
}
