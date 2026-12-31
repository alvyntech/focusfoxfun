import { act, createElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listarMicroaulas } from '@/conteudo'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { mudarFoco } from '../../../tests/apoio/foco'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { achar, nomeDe, renderizar, textoDe, tocar, todos } from '../../../tests/apoio/renderizar'
import { TelaMicroaula } from './TelaMicroaula'
import { TelaMicroaulas } from './TelaMicroaulas'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown, id: '' }))
const router = vi.hoisted(() => ({
  canGoBack: vi.fn(() => true),
  back: vi.fn(),
  replace: vi.fn(),
  navigate: vi.fn(),
  dismissTo: vi.fn(),
}))
vi.mock('expo-router', async () => ({
  ...(await import('../../../tests/apoio/foco')),
  Redirect: ({ href }: { href: string }) => createElement('Redirect', { href }),
  useLocalSearchParams: () => ({ id: aparelho.id }),
  useRouter: () => router,
}))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

const AULAS = listarMicroaulas('2_a_3', 'pt-BR')
const [primeira, segunda] = AULAS as [(typeof AULAS)[0], (typeof AULAS)[0]]
const HOJE = '2026-03-10'

let repositorios: Repositorios

const abrir = async (Tela: () => React.ReactNode) => {
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil>
        <Tela />
      </ComPerfil>
    </PreferenciasProvider>,
  )
  await esperar()
  return tela
}
const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
const botoes = (tela: Parameters<typeof todos>[0]) => todos(tela, 'Pressable').map(nomeDe)

/** Toca e espera guardar. */
async function escolherNoFim(tela: Parameters<typeof todos>[0], botao: string) {
  await tocar(tela, 'Pressable', botao)
  await esperar()
}

async function lerAteAIdeia(id: string) {
  aparelho.id = id
  const tela = await abrir(TelaMicroaula)
  for (let passo = 0; passo < 3; passo++) await tocar(tela, 'Pressable', 'Continuar')
  return tela
}

beforeEach(async () => {
  vi.clearAllMocks()
  router.canGoBack.mockReturnValue(true)
  escolher()
  mudarFoco(true)
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, {
    novoId: () => 'id',
    agora: () => new Date(2026, 2, 10, 12),
  })
  aparelho.repositorios = repositorios
})

describe('a lista', () => {
  it('mostra as dez, na ordem, e abre a que for tocada', async () => {
    const tela = await abrir(TelaMicroaulas)
    expect(AULAS).toHaveLength(10)
    expect(botoes(tela).slice(1)).toEqual(AULAS.map(({ titulo }) => titulo))
    await tocar(tela, 'Pressable', segunda.titulo)
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith({
      pathname: '/microaula/[id]',
      params: { id: segunda.id },
    })
  })

  it('marca as lidas ao voltar para a lista', async () => {
    const tela = await abrir(TelaMicroaulas)
    expect(textoDe(tela)).not.toContain('Lida')
    await act(async () => mudarFoco(false))
    await repositorios.microaulas.marcarLida(primeira.id)
    await act(async () => mudarFoco(true))
    await esperar()
    expect(botoes(tela).slice(1, 3)).toEqual([`${primeira.titulo}, Lida`, segunda.titulo])
  })

  it('continua aberta mesmo sem conseguir ler o que já foi lido', async () => {
    vi.spyOn(repositorios.microaulas, 'leituras').mockRejectedValueOnce(new Error('disco'))
    const tela = await abrir(TelaMicroaulas)
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(botoes(tela)).toContain(primeira.titulo)
  })
})

describe('a leitura', () => {
  it('traz os três passos, um por vez, e só depois a ideia', async () => {
    aparelho.id = primeira.id
    const tela = await abrir(TelaMicroaula)
    for (const [posicao, passo] of primeira.passos.entries()) {
      const texto = textoDe(tela)
      expect(texto).toContain(`Passo ${posicao + 1} de 3`)
      expect(primeira.passos.filter((outro) => texto.includes(outro))).toEqual([passo])
      expect(texto).not.toContain(primeira.ideia)
      expect(botoes(tela)).not.toContain('Só li')
      await tocar(tela, 'Pressable', 'Continuar')
    }
    expect(textoDe(tela)).toContain(primeira.ideia)
    expect(textoDe(tela)).toContain('Opcional')

    await tocar(tela, 'Pressable', 'Passo anterior')
    expect(textoDe(tela)).toContain('Passo 3 de 3')
  })

  it('sair no meio não marca como lida', async () => {
    aparelho.id = primeira.id
    const tela = await abrir(TelaMicroaula)
    await tocar(tela, 'Pressable', 'Continuar')
    await tocar(tela, 'Pressable', 'Voltar')
    expect(router.back).toHaveBeenCalledOnce()
    expect(await repositorios.microaulas.leituras()).toEqual([])
  })

  it('“Vou tentar hoje” fica no lugar da ideia anterior, marca como lida e volta ao início', async () => {
    await escolherNoFim(await lerAteAIdeia(primeira.id), 'Vou tentar hoje')
    await escolherNoFim(await lerAteAIdeia(segunda.id), 'Vou tentar hoje')
    expect(await repositorios.microaulas.ideiaDeHoje()).toBe(segunda.id)
    expect(await repositorios.microaulas.leituras()).toEqual([
      { microaula: primeira.id, dia: HOJE },
      { microaula: segunda.id, dia: HOJE },
    ])
    expect(router.dismissTo.mock.calls).toEqual([['/'], ['/']])
  })

  it.each([
    [true, 'back'],
    [false, 'replace'],
  ] as const)('“Só li” marca como lida e fecha, sem criar ideia (%s)', async (ha, acao) => {
    router.canGoBack.mockReturnValue(ha)
    await escolherNoFim(await lerAteAIdeia(primeira.id), 'Só li')
    expect(await repositorios.microaulas.ideiaDeHoje()).toBeNull()
    expect(await repositorios.microaulas.leituras()).toEqual([
      { microaula: primeira.id, dia: HOJE },
    ])
    expect(router[acao]).toHaveBeenCalledOnce()
    expect(router.dismissTo).not.toHaveBeenCalled()
  })

  it('“Só li” não tira a ideia que já existia', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    await escolherNoFim(await lerAteAIdeia(segunda.id), 'Só li')
    expect(await repositorios.microaulas.ideiaDeHoje()).toBe(primeira.id)
  })

  it('se não guardar, fica na tela, avisa e deixa tentar de novo', async () => {
    vi.spyOn(repositorios.microaulas, 'tentarHoje').mockRejectedValueOnce(new Error('disco'))
    const tela = await lerAteAIdeia(primeira.id)
    await escolherNoFim(tela, 'Vou tentar hoje')
    expect(textoDe(tela)).toContain('Não foi possível salvar agora.')
    expect(router.dismissTo).not.toHaveBeenCalled()
    await escolherNoFim(tela, 'Vou tentar hoje')
    expect(router.dismissTo).toHaveBeenCalledOnce()
  })

  it('dois toques seguidos fecham uma vez só', async () => {
    const tela = await lerAteAIdeia(primeira.id)
    const { onPress } = achar(tela, 'Pressable', 'Só li').props as { onPress: () => void }
    await act(async () => {
      onPress()
      onPress()
    })
    await esperar()
    expect(router.back).toHaveBeenCalledOnce()
  })

  it('um endereço com um id que não existe abre a lista', async () => {
    aparelho.id = 'nao-existe'
    const [redirecionamento] = todos(await abrir(TelaMicroaula), 'Redirect')
    expect(redirecionamento!.props.href).toBe('/microaulas')
  })
})
