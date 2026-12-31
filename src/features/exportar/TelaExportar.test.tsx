import { act } from 'react'
import type { TestInstance } from 'test-renderer'
import { beforeEach, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { IDIOMAS } from '@/locales'
import { contraste } from '../../../tests/apoio/contraste'
import { temporarios } from '../../../tests/apoio/expo-file-system'
import { folha } from '../../../tests/apoio/expo-sharing'
import { fundoDe } from '../../../tests/apoio/fundo'
import { escolher } from '../../../tests/apoio/preferencias'
import { Platform, sistema } from '../../../tests/apoio/react-native'
import { achar, estiloDe, renderizar, textoDe, tocar, todos } from '../../../tests/apoio/renderizar'
import { TelaExportar } from './TelaExportar'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
vi.mock('expo-router', () => ({ useRouter: () => ({}) }))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

const { exportar: textos, comum } = IDIOMAS['pt-BR']
const abrirFolha = vi.fn<typeof folha.abrir>()
let repositorios: Repositorios
let ler: ReturnType<typeof vi.spyOn>
/** O que o outro app recebeu. */
let recebido: string | undefined

beforeEach(async () => {
  escolher()
  temporarios.clear()
  Platform.OS = 'ios'
  sistema.modo = 'light'
  recebido = undefined
  abrirFolha.mockReset().mockImplementation(async (uri) => void (recebido = temporarios.get(uri)))
  folha.abrir = abrirFolha
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, { novoId: () => 'id', agora: () => new Date() })
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  await repositorios.perguntas.criar('Quem pode nos orientar?')
  ler = vi.spyOn(repositorios.exportacao, 'ler')
  aparelho.repositorios = repositorios
})

const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 20)))
const abrir = () =>
  renderizar(
    <PreferenciasProvider>
      <TelaExportar />
    </PreferenciasProvider>,
  )
async function tocarE(tela: TestInstance, nome: string) {
  await tocar(tela, 'Pressable', nome)
  await esperar()
}

it('avisa que o arquivo pode ser lido e não restaura, e só gera depois da confirmação', async () => {
  const tela = await abrir()
  expect(textoDe(tela)).toContain('quem o receber pode ler tudo. Ele não serve para restaurar')
  await tocarE(tela, comum.continuar)
  expect(textoDe(tela)).toContain(textos.confirmar.titulo)
  expect(ler).not.toHaveBeenCalled()
  expect(abrirFolha).not.toHaveBeenCalled()

  await tocarE(tela, textos.confirmar.gerar)
  expect(abrirFolha).toHaveBeenCalledOnce()
  expect(abrirFolha.mock.lastCall![0]).toMatch(/\/focusfoxfun-\d{4}-\d\d-\d\d-\d{4}\.json$/)
  expect(JSON.parse(recebido!)).toMatchObject({
    ...{ versao: 1, Perfil: { Apelido: 'Lia' } },
    'Perguntas para a consulta': ['Quem pode nos orientar?'],
  })
  expect(textoDe(tela)).toContain(textos.terminou)
  expect(temporarios.size).toBe(0)
})

it('cancelar volta ao aviso sem gerar nada', async () => {
  const tela = await abrir()
  await tocarE(tela, comum.continuar)
  await tocarE(tela, comum.cancelar)
  expect(textoDe(tela)).not.toContain(textos.confirmar.titulo)
  expect(() => achar(tela, 'Pressable', comum.continuar)).not.toThrow()
  expect(ler).not.toHaveBeenCalled()
  expect(abrirFolha).not.toHaveBeenCalled()
})

it('dois toques seguidos geram um arquivo só', async () => {
  const tela = await abrir()
  await tocarE(tela, comum.continuar)
  const gerar = achar(tela, 'Pressable', textos.confirmar.gerar).props.onPress as () => void
  await act(async () => {
    gerar()
    gerar()
  })
  await esperar()
  expect(abrirFolha).toHaveBeenCalledOnce()
})

it.each(['a leitura', 'a folha'])('se %s falhar, explica e deixa tentar de novo', async (qual) => {
  if (qual === 'a leitura') ler.mockRejectedValueOnce(new Error('disco'))
  else abrirFolha.mockRejectedValueOnce(new Error('sem app'))
  const tela = await abrir()
  await tocarE(tela, comum.continuar)
  await tocarE(tela, textos.confirmar.gerar)
  expect(textoDe(tela)).toContain(textos.falhou)
  expect(temporarios.size).toBe(0)
  await tocarE(tela, textos.confirmar.gerar)
  expect(textoDe(tela)).toContain(textos.terminou)
})

it.each(['light', 'dark'] as const)('tem contraste AA no modo %s', async (modo) => {
  sistema.modo = modo
  const tela = await abrir()
  await tocarE(tela, comum.continuar)
  for (const texto of todos(tela, 'Text')) {
    const cor = estiloDe(texto).color as string
    expect(contraste(cor, fundoDe(texto, false)), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
  }
})
