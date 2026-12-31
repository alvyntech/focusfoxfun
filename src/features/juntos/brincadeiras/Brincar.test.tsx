import { act } from 'react'
import type { TestInstance } from 'test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listarBrincadeiras } from '@/conteudo'
import { ALVO_INFANTIL, ESPACO } from '@/design-system/tokens'
import type { SessaoEmAndamento } from '@/domain/sessao'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { contraste } from '../../../../tests/apoio/contraste'
import { ancestrais, fundoDe } from '../../../../tests/apoio/fundo'
import { ComPerfil } from '../../../../tests/apoio/perfil'
import { escolher } from '../../../../tests/apoio/preferencias'
import { sistema } from '../../../../tests/apoio/react-native'
import {
  achar,
  estiloDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../../tests/apoio/renderizar'
import { BrincadeiraDaVez } from '../BrincadeiraDaVez'

vi.mock('@/data/preferencias/arquivo', () => import('../../../../tests/apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({ abrirBanco: vi.fn() }))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => ({
  ...(await import('../../../../tests/apoio/foco')),
  useRouter: () => ({}),
}))

beforeEach(() => {
  escolher()
  Object.assign(sistema, { modo: 'light', reduzirMovimento: false, animacoes: 0 })
})

const CATALOGO = listarBrincadeiras('2_a_3', 'pt-BR')
const palavrasDe = (id: string) => CATALOGO.find((item) => item.id === id)!.palavrasDoQuadro

function abrir(id: string) {
  const aberta: SessaoEmAndamento = {
    dia: '2026-03-10',
    etapas: [id, 'b', 'c'].map((brincadeira) => ({ brincadeira, situacao: 'a_fazer' })),
    daVez: 0,
  }
  const nada = async () => {}
  return renderizar(
    <PreferenciasProvider>
      <ComPerfil>
        <BrincadeiraDaVez sessao={aberta} aoMarcar={nada} aoEncerrar={nada} />
      </ComPerfil>
    </PreferenciasProvider>,
  )
}

/** Os botões do adulto usam o tamanho comum e ficam fora do que rola. */
const alvos = (tela: TestInstance) => todos(todos(tela, 'ScrollView')[0]!, 'Pressable')
const apertar = (alvo: TestInstance) => act(async () => (alvo.props.onPress as () => void)())

/** O que se vê e o que o leitor de tela diz: textos, desenhos e estados. */
const retrato = (tela: TestInstance) =>
  JSON.stringify(
    todos(todos(tela, 'ScrollView')[0]!, 'Text', 'Pressable', 'View', 'Svg', 'Path', 'Rect').map(
      (no) => [
        no.type,
        estiloDe(no),
        no.props.accessibilityValue,
        no.props.accessibilityState,
        no.props.d,
        no.props.x,
        no.props.y,
        no.props.width,
        no.type === 'Text' && textoDe(no),
      ],
    ),
  )

// Todas as do catálogo, uma a uma. Uma que não tenha interação falha aqui.
describe.each(CATALOGO.map((item) => [item.titulo, item] as const))('%s', (_titulo, item) => {
  it('mostra o convite e o roteiro do adulto, com o conteúdo do pacote', async () => {
    for (const idioma of ['pt-BR', 'en-CA'] as const) {
      escolher({ idioma })
      const { convite, paraOAdulto, titulo } = listarBrincadeiras('2_a_3', idioma).find(
        ({ id }) => id === item.id,
      )!
      const texto = textoDe(await abrir(item.id))
      for (const parte of [convite, paraOAdulto, titulo]) expect(texto).toContain(parte)
    }
  })

  // A revisão cobre as palavras do catálogo. Uma escrita só na tela ficaria sem ninguém ler.
  it.each(['pt-BR', 'en-CA'] as const)('usa todas as palavras do quadro em %s', async (idioma) => {
    escolher({ idioma })
    const { convite, palavrasDoQuadro } = listarBrincadeiras('2_a_3', idioma).find(
      ({ id }) => id === item.id,
    )!
    const tela = await abrir(item.id)
    const ditas = new Set<string>()
    for (let vez = 0; vez < 6; vez++) {
      for (const alvo of alvos(tela)) {
        const nome = alvo.props.accessibilityLabel as string
        const estado = alvo.props.accessibilityValue as { text: string } | undefined
        if (nome !== convite) ditas.add(nome.replace(/ \d$/, ''))
        if (estado) ditas.add(estado.text)
      }
      await apertar(alvos(tela)[0]!)
    }
    expect([...ditas].sort()).toEqual([...palavrasDoQuadro].sort())
  })

  it('responde a todo toque com movimento reduzido, sem animar nada', async () => {
    sistema.reduzirMovimento = true
    const tela = await abrir(item.id)
    expect(alvos(tela).length).toBeGreaterThan(0)
    for (let vez = 0; vez < 9; vez++) {
      const antes = retrato(tela)
      await apertar(alvos(tela)[vez % alvos(tela).length]!)
      expect(retrato(tela), `toque ${vez + 1}`).not.toBe(antes)
    }
    expect(sistema.animacoes).toBe(0)
  })

  it('anima quando pode', async () => {
    const tela = await abrir(item.id)
    await apertar(alvos(tela)[0]!)
    expect(sistema.animacoes).toBeGreaterThan(0)
  })

  it('tudo o que a criança toca tem o tamanho do alvo infantil, em qualquer estado', async () => {
    const tela = await abrir(item.id)
    for (let vez = 0; vez < 5; vez++) {
      for (const alvo of alvos(tela)) {
        const { minWidth, minHeight, maxWidth, maxHeight, height } = estiloDe(alvo)
        expect(minWidth).toBe(ALVO_INFANTIL)
        expect(minHeight).toBe(ALVO_INFANTIL)
        expect([maxWidth, maxHeight, height]).toEqual([undefined, undefined, undefined])
      }
      await apertar(alvos(tela)[0]!)
    }
  })

  it.each(['light', 'dark'] as const)('contraste AA no modo %s', async (modo) => {
    sistema.modo = modo
    const tela = await abrir(item.id)
    for (const texto of todos(tela, 'Text')) {
      const cor = estiloDe(texto).color as string
      expect(contraste(cor, fundoDe(texto, false)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

it('dois alvos cabem lado a lado em uma tela de 320', async () => {
  const [alvo] = alvos(await abrir('bola-ou-livro'))
  const margens = ancestrais(alvo!)
    .map((no) => Number(estiloDe(no).padding ?? 0))
    .reduce((soma, margem) => soma + 2 * margem, 0)
  expect(margens).toBeGreaterThan(0)
  expect(320 - margens).toBeGreaterThanOrEqual(2 * ALVO_INFANTIL + ESPACO.p)
})

it('nas bolhas, cada uma estoura sozinha e volta com outro toque', async () => {
  const tela = await abrir('bolhas')
  const [bolha, inteira, estourada] = palavrasDe('bolhas')
  const estados = () =>
    alvos(tela).map(({ props }) => (props.accessibilityValue as { text: string }).text)
  await tocar(tela, 'Pressable', `${bolha} 2`)
  expect(estados()).toEqual([inteira, estourada, inteira])
  await tocar(tela, 'Pressable', `${bolha} 2`)
  expect(estados()).toEqual([inteira, inteira, inteira])
})

it('em Bola ou livro, dá para mudar de ideia, e só uma fica escolhida', async () => {
  const tela = await abrir('bola-ou-livro')
  const [bola, livro] = palavrasDe('bola-ou-livro') as [string, string]
  const escolhida = (nome: string) => achar(tela, 'Pressable', nome).props.accessibilityState
  for (const [toque, outra] of [
    [bola, livro],
    [livro, bola],
  ] as const) {
    await tocar(tela, 'Pressable', toque)
    expect(escolhida(toque)).toEqual({ selected: true })
    expect(escolhida(outra)).toEqual({ selected: false })
  }
})

it('no tambor, depois do primeiro toque, todo toque é uma batida', async () => {
  const tela = await abrir('nosso-tambor')
  const [silencio, umaMao, outraMao] = palavrasDe('nosso-tambor')
  const ouvidos: string[] = []
  for (let vez = 0; vez < 5; vez++) {
    ouvidos.push((alvos(tela)[0]!.props.accessibilityValue as { text: string }).text)
    await apertar(alvos(tela)[0]!)
  }
  expect(ouvidos).toEqual([silencio, umaMao, outraMao, umaMao, outraMao])
})
