import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { CONTATOS } from '@/domain/contatos'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { contraste } from '../../../tests/apoio/contraste'
import { fundoDe } from '../../../tests/apoio/fundo'
import { escolher } from '../../../tests/apoio/preferencias'
import { sistema } from '../../../tests/apoio/react-native'
import {
  achar,
  estaMarcada,
  estiloDe,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import { TelaSeguranca } from './TelaSeguranca'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
vi.mock('expo-router', async () => ({
  ...(await import('../../../tests/apoio/foco')),
  useRouter: () => ({}),
}))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

let repositorios: Repositorios

beforeEach(async () => {
  escolher()
  Object.assign(sistema, { modo: 'light', linksAbertos: [], naoAbreLinks: false })
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  repositorios = criarRepositorios(conexao, {
    novoId: () => `id-${++ultimo}`,
    agora: () => new Date(2026, 2, 10, 12),
  })
  aparelho.repositorios = repositorios
})

const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))

async function abrir() {
  const tela = await renderizar(
    <PreferenciasProvider>
      <CartaoDoIdioma />
      <TelaSeguranca />
    </PreferenciasProvider>,
  )
  await esperar()
  return tela
}

const textosDa = (tela: Parameters<typeof todos>[0]) => todos(tela, 'Text').map(textoDe)
const paginasDa = (tela: Parameters<typeof todos>[0]) =>
  todos(tela, 'Pressable').filter((no) => textoDe(no) === 'Abrir a página oficial')

it('abre em Ontário com cada número, fonte e data por escrito, sem usar a internet', async () => {
  const rede = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Modo avião'))
  const tela = await abrir()
  const lidos = textosDa(tela)
  for (const { telefone, fonte } of CONTATOS.ontario) {
    if (telefone) {
      expect(lidos).toContain(telefone.escrito)
      expect(achar(tela, 'Text', telefone.escrito).props.selectable).toBe(true)
    }
    expect(lidos).toContain(`Fonte: ${fonte.nome}. Conferida em 31 de dez. de 2026.`)
  }
  expect(rede).not.toHaveBeenCalled()
  expect(sistema.linksAbertos).toEqual([])
  rede.mockRestore()
})

it('só liga e só abre páginas quando o adulto toca', async () => {
  const tela = await abrir()
  await tocar(tela, 'Pressable', 'Ligar para 911')
  expect(sistema.linksAbertos).toEqual(['tel:911'])
  await tocar(tela, 'Pressable', 'Ligar para 1-866-531-2600')
  expect(sistema.linksAbertos.at(-1)).toBe('tel:+18665312600')

  sistema.linksAbertos = []
  const paginas = paginasDa(tela)
  expect(new Set(paginas.map(nomeDe)).size).toBe(CONTATOS.ontario.length)
  for (const pagina of paginas) await act(async () => (pagina.props.onPress as () => void)())
  expect(sistema.linksAbertos).toEqual(CONTATOS.ontario.map(({ fonte }) => fonte.url))
})

describe('quando o aparelho não abre', () => {
  beforeEach(() => void (sistema.naoAbreLinks = true))

  it('a ligação, mostra o número para copiar', async () => {
    const tela = await abrir()
    await tocar(tela, 'Pressable', 'Ligar para 811')
    expect(textoDe(tela)).toContain('O aparelho não abriu a ligação.')
    const numeros = todos(tela, 'Text').filter((no) => textoDe(no) === '811')
    expect(numeros.map(({ props }) => props.selectable)).toEqual([true, true])
  })

  it('a página, mostra o endereço, e o aviso some quando ela abrir', async () => {
    const tela = await abrir()
    const { url } = CONTATOS.ontario[0]!.fonte
    const tocarNaPagina = () => act(async () => (paginasDa(tela)[0]!.props.onPress as () => void)())
    await tocarNaPagina()
    expect(achar(tela, 'Text', url).props.selectable).toBe(true)
    sistema.naoAbreLinks = false
    await tocarNaPagina()
    expect(textosDa(tela)).not.toContain(url)
  })
})

it('“Outro lugar” traz só o texto geral, sem o número de lugar nenhum, e fica guardado', async () => {
  await tocar(await abrir(), 'Pressable', 'Outro lugar')
  await esperar()
  expect((await repositorios.ajustes.ler()).regiao).toBe('outro_lugar')

  const tela = await abrir()
  expect(estaMarcada(achar(tela, 'Pressable', 'Outro lugar'))).toBe(true)
  expect(textoDe(tela)).toContain('Use o número de emergência do lugar onde você está.')
  expect(textoDe(tela)).not.toMatch(/\d/)
})

it.each(['ontario', 'outro_lugar'] as const)('trocar o idioma não muda %s', async (regiao) => {
  await repositorios.ajustes.mudar({ regiao })
  const tela = await abrir()
  await tocar(tela, 'Pressable', 'English (Canada)')
  await esperar()
  const nome = { ontario: 'Ontario, Canada', outro_lugar: 'Somewhere else' }[regiao]
  expect(estaMarcada(achar(tela, 'Pressable', nome))).toBe(true)
  expect(todos(tela, 'Pressable').some((no) => nomeDe(no) === 'Call 911')).toBe(
    regiao === 'ontario',
  )
  expect((await repositorios.ajustes.ler()).regiao).toBe(regiao)
})

it('nada do diário muda a tela', async () => {
  const antes = textosDa(await abrir())
  const listar = vi.spyOn(repositorios.registros, 'listar')
  for (let vez = 0; vez < 5; vez++) {
    await repositorios.registros.criar({
      ...{ tema: 'momento_dificil', dia: '2026-03-10', hora: '10:15', detalhes: {} },
      observacao: 'Estou muito preocupada. É uma emergência?',
    })
  }
  expect(textosDa(await abrir())).toEqual(antes)
  expect(listar).not.toHaveBeenCalled()
})

it('se o banco falhar, a escolha ainda mostra os contatos', async () => {
  const falha = () => Promise.reject(new Error('disco'))
  aparelho.repositorios = { ajustes: { ler: falha, mudar: falha } }
  const tela = await abrir()
  expect(textoDe(tela)).toContain('Não foi possível ler')
  await tocar(tela, 'Pressable', 'Ontário, Canadá')
  await esperar()
  expect(textosDa(tela)).toContain('911')
  expect(textoDe(tela)).toContain('A região mudou agora, mas não foi possível salvar.')
})

it.each(['light', 'dark'] as const)('tem contraste AA no modo %s', async (modo) => {
  sistema.modo = modo
  for (const texto of todos(await abrir(), 'Text')) {
    const cor = estiloDe(texto).color as string
    expect(contraste(cor, fundoDe(texto, false)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
  }
})
