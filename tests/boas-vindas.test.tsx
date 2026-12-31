import { act, createElement, type ReactNode } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import type { FaixaEtaria } from '@/domain/faixa-etaria'
import { usePerfil } from '@/features/perfil/usePerfil'
import { IDIOMAS } from '@/locales'
import Layout from '../app/_layout'
import { disco, escolher } from './apoio/preferencias'
import { apertarVoltar, mudarMovimentoDoAparelho, Platform, sistema } from './apoio/react-native'
import {
  achar,
  desmontarTudo,
  esperarOBanco,
  estaMarcada,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from './apoio/renderizar'

// O app sobre um SQLite de verdade. A abertura cifrada e a navegação são de mentira.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  Telas: (): ReactNode => null,
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: aparelho.banco }),
}))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  DefaultTheme: { colors: {} },
  Stack: () => createElement(aparelho.Telas),
  ThemeProvider: ({ children }: { children: ReactNode }) => children,
  useRouter: () => ({ canGoBack: () => false, replace: () => {} }),
}))

const { TelaAjustes } = await import('@/features/ajustes/TelaAjustes')

const { boasVindas, comum, perfil: textos, banco: textosDoBanco } = IDIOMAS['pt-BR']

/** Uma tela qualquer aberta por baixo de Ajustes. */
function OutraTela() {
  const { perfil } = usePerfil()
  return createElement('Outra', null, `${perfil.apelido} ${perfil.faixa}`)
}

const Telas = () => (
  <>
    <OutraTela />
    <TelaAjustes />
  </>
)

let conexao: Conexao
let repositorios: Repositorios

beforeEach(async () => {
  Platform.OS = 'ios'
  sistema.reduzirMovimento = false
  sistema.anuncios = []
  escolher()
  conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  repositorios = criarRepositorios(conexao, {
    novoId: () => `id-${++ultimo}`,
    agora: () => new Date(2026, 2, 10, 12),
  })
  aparelho.banco = conexao
  aparelho.Telas = Telas
})

afterEach(desmontarTudo)

async function abrir() {
  const app = await renderizar(<Layout />)
  await esperarOBanco()
  return app
}
async function tocarE(app: TestInstance, nome: string) {
  await tocar(app, 'Pressable', nome)
  await esperarOBanco()
}
const digitar = (app: TestInstance, texto: string) =>
  act(async () =>
    (todos(app, 'TextInput')[0]!.props.onChangeText as (texto: string) => void)(texto),
  )
const titulo = (app: TestInstance) =>
  textoDe(todos(app, 'Text').find(({ props }) => props.accessibilityRole === 'header')!)
const outra = (app: TestInstance) => textoDe(todos(app, 'Outra')[0]!)
const dentro = (app: TestInstance) => todos(app, 'Outra').length > 0

describe('as boas-vindas', () => {
  it('em três passos, sem apelido, levam ao app, e não voltam na próxima abertura', async () => {
    const app = await abrir()
    expect(titulo(app)).toBe(boasVindas.inicio.titulo)
    expect(textoDe(app)).toContain('Passo 1 de 3')
    expect(textoDe(app)).toContain(boasVindas.oQueNaoFaz)
    expect(textoDe(app)).toContain(boasVindas.semConta)
    await tocarE(app, boasVindas.inicio.comecar)

    expect(titulo(app)).toBe(boasVindas.quem.titulo)
    // Só um campo: o app não pede nome completo, foto, nascimento nem diagnóstico.
    expect(todos(app, 'TextInput')).toHaveLength(1)
    await tocarE(app, textos.faixas['4_a_5'])
    await tocarE(app, comum.continuar)

    expect(titulo(app)).toBe(boasVindas.conforto.titulo)
    expect(dentro(app)).toBe(false)
    expect(await repositorios.perfil.ler()).toBeNull()
    await tocarE(app, boasVindas.conforto.abrir)

    expect(outra(app)).toBe('null 4_a_5')
    expect(await repositorios.perfil.ler()).toEqual({ apelido: null, faixa: '4_a_5' })
    expect((await repositorios.ajustes.ler()).som).toBe(false)
    expect(dentro(await abrir())).toBe(true)
  })

  it('sem a faixa, dizem o que falta e não avançam', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    await tocarE(app, comum.continuar)
    expect(titulo(app)).toBe(boasVindas.quem.titulo)
    expect(textoDe(app)).toContain(textos.faltaFaixa)
    await tocarE(app, textos.faixas['2_a_3'])
    expect(textoDe(app)).not.toContain(textos.faltaFaixa)
  })

  it('voltar mantém o que foi escolhido, e o Voltar do Android só sai do app no primeiro passo', async () => {
    const app = await abrir()
    expect(apertarVoltar()).toBe(false)
    await tocarE(app, boasVindas.inicio.comecar)
    await digitar(app, 'Lia')
    await tocarE(app, textos.faixas.abaixo_de_2)
    expect(textoDe(app)).toContain(textos.soOAdulto)
    await tocarE(app, comum.continuar)

    await act(async () => void expect(apertarVoltar()).toBe(true))
    expect(titulo(app)).toBe(boasVindas.quem.titulo)
    expect(todos(app, 'TextInput')[0]!.props.value).toBe('Lia')
    expect(estaMarcada(achar(app, 'Pressable', textos.faixas.abaixo_de_2))).toBe(true)
    await tocarE(app, 'Voltar')
    expect(titulo(app)).toBe(boasVindas.inicio.titulo)
    expect(apertarVoltar()).toBe(false)
  })

  it('o conforto vale na hora, e o som escolhido fica guardado', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    await tocarE(app, textos.faixas['2_a_3'])
    await tocarE(app, comum.continuar)
    expect(estaMarcada(achar(app, 'Pressable', 'Som'))).toBe(false)
    expect(estaMarcada(achar(app, 'Pressable', 'Animações'))).toBe(true)

    await tocarE(app, 'Som')
    await tocarE(app, 'Animações')
    await tocarE(app, 'Escuro')
    expect(disco.guardadas).toMatchObject({ movimento: 'reduzido', tema: 'escuro' })
    expect(estaMarcada(achar(app, 'Pressable', 'Animações'))).toBe(false)
    await tocarE(app, boasVindas.conforto.abrir)
    expect((await repositorios.ajustes.ler()).som).toBe(true)
  })

  it('abaixo de 2 anos não oferecem som, nem guardam o que foi ligado antes de trocar a faixa', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    await tocarE(app, textos.faixas['2_a_3'])
    await tocarE(app, comum.continuar)
    await tocarE(app, 'Som')
    await tocarE(app, 'Voltar')
    await tocarE(app, textos.faixas.abaixo_de_2)
    await tocarE(app, comum.continuar)
    expect(todos(app, 'Pressable').map(nomeDe)).not.toContain('Som')
    await tocarE(app, boasVindas.conforto.abrir)
    expect((await repositorios.ajustes.ler()).som).toBe(false)
  })

  it('se o aparelho já reduz o movimento, dizem por que não dá para ligar', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    await tocarE(app, textos.faixas['2_a_3'])
    await tocarE(app, comum.continuar)
    await act(async () => mudarMovimentoDoAparelho(true))
    expect(achar(app, 'Pressable', 'Animações').props.disabled).toBe(true)
    expect(textoDe(app)).toContain('O aparelho está com movimento reduzido.')
  })

  it('se não der para guardar, avisam, mantêm as escolhas e deixam tentar de novo', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    await digitar(app, 'Lia')
    await tocarE(app, textos.faixas['2_a_3'])
    await tocarE(app, comum.continuar)
    vi.spyOn(conexao, 'runAsync').mockRejectedValueOnce(new Error('disco cheio'))
    await tocarE(app, boasVindas.conforto.abrir)
    expect(textoDe(app)).toContain(comum.naoGuardou)
    expect(dentro(app)).toBe(false)
    await tocarE(app, boasVindas.conforto.abrir)
    expect(outra(app)).toBe('Lia 2_a_3')
  })

  it('dizem ao leitor de tela em que passo está', async () => {
    const app = await abrir()
    await tocarE(app, boasVindas.inicio.comecar)
    expect(sistema.anuncios.at(-1)).toBe('Passo 2 de 3. Quem está com você?')
  })

  it('não aparecem quando a leitura falha: haveria um perfil por cima do que já existe', async () => {
    await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
    vi.spyOn(conexao, 'getFirstAsync').mockRejectedValueOnce(new Error('disco'))
    const app = await abrir()
    expect(titulo(app)).toBe(textosDoBanco.falhas['banco-ilegivel'].titulo)
    await tocarE(app, textosDoBanco.tentarDeNovo)
    expect(outra(app)).toBe('Lia 2_a_3')
  })
})

describe('o perfil em Ajustes', () => {
  /** Todas as linhas das tabelas do que a família escreveu e fez. */
  const guardado = async () =>
    Promise.all([
      repositorios.registros.listar(),
      repositorios.perguntas.listar(),
      repositorios.sessoes.listar(),
      repositorios.microaulas.leituras(),
      repositorios.ajustes.ler(),
    ])

  beforeEach(async () => {
    await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
    await repositorios.registros.criar({
      ...{ tema: 'momento_bom', dia: '2026-03-10', hora: '10:15' },
      ...{ detalhes: {}, observacao: 'Fez uma ponte com dois livros.' },
    })
    await repositorios.perguntas.criar('Quem pode orientar a família?')
    await repositorios.microaulas.marcarLida('uma-microaula')
    await repositorios.sessoes.comecar(['a', 'b', 'c'])
    await repositorios.sessoes.marcar(0, 'feita')
    await repositorios.sessoes.encerrar()
  })

  it.each<FaixaEtaria>(['abaixo_de_2', '4_a_5'])(
    'trocar a faixa para %s vale na hora em todas as telas e não apaga nada',
    async (faixa) => {
      const antes = await guardado()
      expect(antes.slice(0, 4).every((lista) => (lista as unknown[]).length === 1)).toBe(true)
      const app = await abrir()
      await tocarE(app, textos.mudar)
      await tocarE(app, textos.faixas[faixa])
      expect(outra(app)).toBe('Lia 2_a_3')
      await tocarE(app, comum.guardar)

      expect(outra(app)).toBe(`Lia ${faixa}`)
      expect(todos(app, 'Modal')).toEqual([])
      expect(textoDe(app)).toContain(textos.atualizado)
      expect(await guardado()).toEqual(antes)
    },
  )

  it('o apelido pode ficar vazio', async () => {
    const app = await abrir()
    await tocarE(app, textos.mudar)
    await digitar(app, '  ')
    await tocarE(app, comum.guardar)
    expect(await repositorios.perfil.ler()).toEqual({ apelido: null, faixa: '2_a_3' })
    expect(textoDe(app)).toContain(textos.semApelido)
  })

  it('fechar sem salvar não muda nada', async () => {
    const app = await abrir()
    await tocarE(app, textos.mudar)
    await digitar(app, 'Outro')
    await tocarE(app, comum.fechar)
    expect(outra(app)).toBe('Lia 2_a_3')
    await tocarE(app, textos.mudar)
    expect(todos(app, 'TextInput')[0]!.props.value).toBe('Lia')
  })

  it('se não der para guardar, avisa e mantém o que foi escrito', async () => {
    const app = await abrir()
    await tocarE(app, textos.mudar)
    await digitar(app, 'Lili')
    vi.spyOn(conexao, 'runAsync').mockRejectedValueOnce(new Error('disco cheio'))
    await tocarE(app, comum.guardar)
    expect(textoDe(app)).toContain(comum.naoGuardou)
    expect(outra(app)).toBe('Lia 2_a_3')
    expect(todos(app, 'TextInput')[0]!.props.value).toBe('Lili')
    await tocarE(app, comum.guardar)
    expect(outra(app)).toBe('Lili 2_a_3')
  })
})
