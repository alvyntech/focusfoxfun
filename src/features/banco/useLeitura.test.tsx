import { act, createElement, useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { mudarFoco } from '../../../tests/apoio/foco'
import { escolher } from '../../../tests/apoio/preferencias'
import { mudarSituacaoDoApp } from '../../../tests/apoio/react-native'
import { renderizar, textoDe, tocar, todos } from '../../../tests/apoio/renderizar'
import { FalhaAoLer } from './FalhaAoLer'
import { useLeitura } from './useLeitura'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
vi.mock('expo-router', () => import('../../../tests/apoio/foco'))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('./useRepositorios', () => ({ useRepositorios: () => aparelho.repositorios }))

type Ler = (repositorios: Repositorios) => Promise<string[] | null>
const lerPerguntas: Ler = async ({ perguntas }) => (await perguntas.listar()).map((p) => p.texto)

let repositorios: Repositorios

function Lista({ ler }: { ler: Ler }) {
  const leitura = useLeitura(ler)
  const { dados, carregando, falhou, reler } = leitura
  return (
    <PreferenciasProvider>
      {createElement('Lista', { leitura }, carregando ? 'carregando' : JSON.stringify(dados))}
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
    </PreferenciasProvider>
  )
}

const lista = (tela: Parameters<typeof todos>[0]) => textoDe(todos(tela, 'Lista')[0]!)
const leituraDe = (tela: Parameters<typeof todos>[0]) =>
  todos(tela, 'Lista')[0]!.props.leitura as ReturnType<typeof useLeitura<string[] | null>>
const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
const adiada = <T,>() => {
  let terminar = (_: T) => {}
  const promessa = new Promise<T>((seguir) => (terminar = seguir))
  return { promessa, terminar }
}

beforeEach(async () => {
  escolher()
  mudarFoco(true)
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  repositorios = criarRepositorios(conexao, {
    novoId: () => `id-${++ultimo}`,
    agora: () => new Date(2026, 2, 10, 12, 0, ultimo),
  })
  aparelho.repositorios = repositorios
  await repositorios.perguntas.criar('Primeira?')
})

it('avisa que está carregando e depois mostra os dados', async () => {
  const { promessa, terminar } = adiada<string[]>()
  const ler: Ler = () => promessa
  const tela = await renderizar(<Lista ler={ler} />)
  expect(lista(tela)).toBe('carregando')
  await act(async () => terminar(['Pronta?']))
  expect(lista(tela)).toBe('["Pronta?"]')
})

it('um resultado nulo é um resultado, e não falta de leitura', async () => {
  const ler: Ler = async () => null
  expect(lista(await renderizar(<Lista ler={ler} />))).toBe('null')
})

it('relê ao voltar para a aba e ao voltar para o app, e só com a tela em foco', async () => {
  const ler = vi.fn(lerPerguntas)
  const tela = await renderizar(<Lista ler={ler} />)
  await esperar()
  expect(lista(tela)).toBe('["Primeira?"]')

  await act(async () => mudarFoco(false))
  await repositorios.perguntas.criar('Segunda?')
  await act(async () => mudarSituacaoDoApp('active'))
  expect(ler).toHaveBeenCalledOnce()

  await act(async () => mudarFoco(true))
  await esperar()
  expect(lista(tela)).toBe('["Primeira?","Segunda?"]')

  await repositorios.perguntas.criar('Terceira?')
  await act(async () => mudarSituacaoDoApp('background'))
  expect(ler).toHaveBeenCalledTimes(2)
  await act(async () => mudarSituacaoDoApp('active'))
  await esperar()
  expect(lista(tela)).toContain('Terceira?')
})

it('depois de escrever, relê e devolve o que foi criado', async () => {
  const tela = await renderizar(<Lista ler={lerPerguntas} />)
  await esperar()
  await act(async () => {
    const criada = await leituraDe(tela).escrever(({ perguntas }) => perguntas.criar('Nova?'))
    expect(criada).toMatchObject({ texto: 'Nova?' })
  })
  expect(lista(tela)).toBe('["Primeira?","Nova?"]')
})

it('se a escrita falhar, rejeita, e o que estava na tela continua', async () => {
  const tela = await renderizar(<Lista ler={lerPerguntas} />)
  await esperar()
  await act(async () => {
    await expect(leituraDe(tela).escrever(({ perguntas }) => perguntas.criar(' '))).rejects.toThrow(
      'Dados inválidos',
    )
  })
  expect(lista(tela)).toBe('["Primeira?"]')
  expect(leituraDe(tela).falhou).toBe(false)
})

it('se guardar e não conseguir reler, não diz que a escrita falhou', async () => {
  const ler = vi.fn(lerPerguntas)
  const tela = await renderizar(<Lista ler={ler} />)
  await esperar()
  ler.mockRejectedValueOnce(new Error('disco'))
  await act(async () => {
    await leituraDe(tela).escrever(({ perguntas }) => perguntas.criar('Nova?'))
  })
  expect(leituraDe(tela).falhou).toBe(true)
  expect(lista(tela)).toBe('["Primeira?"]')
  expect(await repositorios.perguntas.listar()).toHaveLength(2)
})

it('se não conseguir ler, explica e tenta de novo quando o adulto pede', async () => {
  const ler = vi.fn(lerPerguntas).mockRejectedValueOnce(new Error('disco'))
  const tela = await renderizar(<Lista ler={ler} />)
  expect(textoDe(tela)).toContain('Nada foi apagado.')
  await tocar(tela, 'Pressable', 'Tentar de novo')
  await esperar()
  expect(textoDe(tela)).toBe('["Primeira?"]')
})

it('uma leitura antiga que termina depois não desfaz a nova', async () => {
  const antiga = adiada<string[]>()
  const nova = adiada<string[]>()
  const ler = vi.fn<Ler>().mockReturnValueOnce(antiga.promessa).mockReturnValueOnce(nova.promessa)
  const tela = await renderizar(<Lista ler={ler} />)
  await act(async () => void leituraDe(tela).reler())
  await act(async () => nova.terminar(['nova']))
  await act(async () => antiga.terminar(['antiga']))
  expect(lista(tela)).toBe('["nova"]')
})

it('ao trocar de leitura, os dados da anterior somem', async () => {
  const outra = adiada<string[]>()
  const lerOutra: Ler = () => outra.promessa
  function Pai() {
    const [ler, setLer] = useState<Ler>(() => lerPerguntas)
    return (
      <>
        <Lista ler={ler} />
        {createElement('Pressable', { onPress: () => setLer(() => lerOutra) }, 'trocar')}
      </>
    )
  }
  const tela = await renderizar(<Pai />)
  await esperar()
  await tocar(tela, 'Pressable', 'trocar')
  expect(lista(tela)).toBe('carregando')
  await act(async () => outra.terminar(['outra']))
  expect(lista(tela)).toBe('["outra"]')
})

it('se a leitura mudar enquanto guarda, relê a de agora, e não a de antes', async () => {
  const escrita = adiada<void>()
  const lerOutra: Ler = async () => ['outra']
  function Pai() {
    const [ler, setLer] = useState<Ler>(() => lerPerguntas)
    return (
      <>
        <Lista ler={ler} />
        {createElement('Pressable', { onPress: () => setLer(() => lerOutra) }, 'trocar')}
      </>
    )
  }
  const tela = await renderizar(<Pai />)
  await esperar()
  const escrevendo = leituraDe(tela).escrever(() => escrita.promessa)
  await tocar(tela, 'Pressable', 'trocar')
  await act(async () => {
    escrita.terminar()
    await escrevendo
  })
  expect(lista(tela)).toBe('["outra"]')
})
