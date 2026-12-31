import { act, createElement, type ReactNode } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarCopia } from '@/data/copia/copia'
import { resumirDados } from '@/data/copia/dados'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { TelaAjustes } from '@/features/ajustes/TelaAjustes'
import { useLeitura } from '@/features/banco/useLeitura'
import { TelaGuardarCopia } from '@/features/copia/TelaGuardarCopia'
import { TelaTrazerCopia } from '@/features/copia/TelaTrazerCopia'
import { usePerfil } from '@/features/perfil/usePerfil'
import Layout from '../app/_layout'
import { disco, escolher } from './apoio/preferencias'
import { Platform, sistema } from './apoio/react-native'
import { achar, desmontarTudo, renderizar, textoDe, tocar, todos } from './apoio/renderizar'

// O app inteiro sobre um SQLite e uma cifra de verdade. Só a navegação e os arquivos são de mentira.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  Telas: (): ReactNode => null,
}))
const arquivos = vi.hoisted(() => ({
  escolherArquivo: vi.fn(),
  compartilhar: vi.fn(),
  salvarEmPasta: vi.fn(),
}))
const router = vi.hoisted(() => ({ navigate: vi.fn(), dismissTo: vi.fn(), canGoBack: () => true }))
vi.mock('@/features/copia/arquivos', () => arquivos)
vi.mock('@/data/copia/memoria', () => ({ abrirMemoria: async () => conexaoDeTeste() }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }))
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
  useRouter: () => router,
}))

const SENHA = 'girafa azul no telhado'
// Na hora do aparelho: a tela mostra o dia de lá, e em UTC ele mudaria com o fuso.
const AGORA = new Date(2026, 2, 10, 15)

async function banco(apelido?: string): Promise<Conexao> {
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  if (!apelido) return conexao
  const { perfil, registros } = criarRepositorios(conexao, {
    novoId: () => crypto.randomUUID(),
    agora: () => AGORA,
  })
  await perfil.guardar({ apelido, faixa: '2_a_3' })
  await registros.criar({
    ...{ tema: 'momento_bom', dia: '2026-03-09', hora: '10:00' },
    ...{ detalhes: {}, observacao: `Escrito por ${apelido}` },
  })
  return conexao
}
const copiaDe = async (apelido: string) => criarCopia(await banco(apelido), SENHA, AGORA)

let conexao: Conexao

const lerRegistros = ({ registros }: Repositorios) => registros.listar()

/** Uma aba aberta por baixo, que já leu o perfil e o diário. */
function Aba() {
  const { perfil } = usePerfil()
  const { dados } = useLeitura(lerRegistros)
  return createElement('Aba', null, `${perfil.apelido}: ${dados?.[0]?.observacao}`)
}
const aba = (app: TestInstance) => todos(app, 'Aba').map(textoDe)

beforeEach(async () => {
  vi.clearAllMocks()
  conexao = await banco('Bia')
  aparelho.banco = conexao
  Platform.OS = 'ios'
  sistema.alertas = []
  escolher()
})
afterEach(desmontarTudo)

const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 10)))

/** O banco e a cifra respondem em outra volta do laço de eventos. */
async function ate(app: TestInstance, texto: string) {
  for (let volta = 0; volta < 300 && !textoDe(app).includes(texto); volta++) await esperar()
  expect(textoDe(app)).toContain(texto)
}

async function abrirApp(Tela: () => ReactNode, texto: string) {
  aparelho.Telas = Tela
  const app = await renderizar(<Layout />)
  await ate(app, texto)
  return app
}

const escrever = (app: TestInstance, rotulo: string, texto: string) =>
  act(async () =>
    (achar(app, 'TextInput', rotulo).props.onChangeText as (valor: string) => void)(texto),
  )

const apelidoGuardado = async () => (await resumirDados(conexao))?.apelido

it('Ajustes leva a guardar e a trazer uma cópia', async () => {
  const app = await abrirApp(TelaAjustes, 'Cópia cifrada')
  await tocar(app, 'Pressable', 'Guardar uma cópia')
  expect(router.navigate).toHaveBeenLastCalledWith('/guardar-copia')
  await tocar(app, 'Pressable', 'Trazer uma cópia')
  expect(router.navigate).toHaveBeenLastCalledWith('/trazer-copia')
})

describe('guardar uma cópia', () => {
  const criar = async (app: TestInstance, senha: string, repetida = senha) => {
    await escrever(app, 'Crie uma senha para a cópia', senha)
    await escrever(app, 'Escreva a senha de novo', repetida)
    await tocar(app, 'Pressable', 'Criar a cópia')
  }

  it('avisa, antes de criar, que a senha não pode ser recuperada', async () => {
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    expect(textoDe(app)).toContain('A senha não pode ser recuperada, nem por nós.')
    expect(textoDe(app)).toContain('Guarde o arquivo fora deste aparelho.')
  })

  it('não cria com senha curta ou diferente', async () => {
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    await criar(app, 'girafa')
    expect(textoDe(app)).toContain('Use pelo menos 10 caracteres.')
    await criar(app, SENHA, 'girafa azul')
    expect(textoDe(app)).toContain('As duas senhas estão diferentes.')
    expect(textoDe(app)).not.toContain('A cópia está pronta')
  })

  it('esconde a senha até a pessoa pedir para ver', async () => {
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    const escondidas = () =>
      todos(app, 'TextInput').map(({ props }) => props.secureTextEntry as boolean)
    expect(escondidas()).toEqual([true, true])
    await tocar(app, 'Pressable', 'Mostrar a senha')
    expect(escondidas()).toEqual([false, false])
  })

  it('no iPhone, entrega a cópia pela folha de compartilhamento', async () => {
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    await criar(app, SENHA)
    await ate(app, 'A cópia está pronta')
    expect(textoDe(app)).not.toContain('Salvar em uma pasta')
    await tocar(app, 'Pressable', 'Compartilhar ou salvar')

    const [bytes, nome] = arquivos.compartilhar.mock.calls[0] as [Uint8Array, string]
    expect(nome).toMatch(/^focusfoxfun-\d{4}-\d\d-\d\d\.focusfoxfun$/)
    expect(Buffer.from(bytes).includes('Bia')).toBe(false)
  })

  it('no Android, também salva em uma pasta, avisa se falhar e deixa tentar de novo', async () => {
    Platform.OS = 'android'
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    await criar(app, SENHA)
    await ate(app, 'A cópia está pronta')

    arquivos.salvarEmPasta.mockRejectedValueOnce(new Error('sem espaço'))
    await tocar(app, 'Pressable', 'Salvar em uma pasta')
    await ate(app, 'Não foi possível guardar o arquivo aí.')

    arquivos.salvarEmPasta.mockResolvedValueOnce(false)
    await tocar(app, 'Pressable', 'Salvar em uma pasta')
    await ate(app, 'A cópia está pronta')

    arquivos.salvarEmPasta.mockResolvedValueOnce(true)
    await tocar(app, 'Pressable', 'Salvar em uma pasta')
    await ate(app, 'A cópia está na pasta escolhida')
    expect(textoDe(app)).not.toContain('a cópia se perde')
  })

  it('depois de salvar, desistir de outra pasta ou compartilhar não esconde que está salva', async () => {
    Platform.OS = 'android'
    const app = await abrirApp(TelaGuardarCopia, 'Criar a cópia')
    await criar(app, SENHA)
    await ate(app, 'a cópia se perde')
    arquivos.salvarEmPasta.mockResolvedValueOnce(true)
    await tocar(app, 'Pressable', 'Salvar em uma pasta')
    await ate(app, 'A cópia está na pasta escolhida')

    arquivos.salvarEmPasta.mockResolvedValueOnce(false)
    await tocar(app, 'Pressable', 'Salvar em uma pasta')
    await tocar(app, 'Pressable', 'Compartilhar')
    expect(arquivos.compartilhar).toHaveBeenCalledOnce()
    expect(textoDe(app)).toContain('A cópia está na pasta escolhida')
    expect(textoDe(app)).not.toContain('a cópia se perde')
  })
})

describe('trazer uma cópia', () => {
  const comCopia = async (arquivo: Uint8Array) => {
    arquivos.escolherArquivo.mockResolvedValueOnce(arquivo)
    const app = await abrirApp(
      () => (
        <>
          <Aba />
          <TelaTrazerCopia />
        </>
      ),
      'Escolher o arquivo',
    )
    await tocar(app, 'Pressable', 'Escolher o arquivo')
    return app
  }
  const abrir = async (app: TestInstance, senha: string) => {
    await escrever(app, 'Senha da cópia', senha)
    await tocar(app, 'Pressable', 'Abrir a cópia')
  }

  const responder = (indice: number) =>
    act(async () => sistema.alertas[indice]!.botoes[1]!.onPress!())

  it('mostra os dois lados, pergunta de novo e só então troca tudo', async () => {
    const app = await comCopia(await copiaDe('Léo'))
    expect(aba(app)).toEqual(['Bia: Escrito por Bia'])
    await abrir(app, SENHA)
    await ate(app, 'Confira a cópia')
    for (const texto of ['Léo', '1 registro no diário', 'Feita em 10 de mar. de 2026']) {
      expect(textoDe(app)).toContain(texto)
    }
    expect(textoDe(app)).toContain('Neste aparelhoBia')
    expect(await apelidoGuardado()).toBe('Bia')

    await tocar(app, 'Pressable', 'Trocar pelo que está na cópia')
    expect(sistema.alertas).toMatchObject([
      {
        titulo: 'Trocar tudo pela cópia?',
        botoes: [{ style: 'cancel' }, { style: 'destructive' }],
      },
    ])
    expect(sistema.alertas[0]!.botoes[0]!.onPress).toBeUndefined()
    expect(await apelidoGuardado()).toBe('Bia')

    await responder(0)
    // A tela volta ao começo e o resto do app passa a mostrar o que veio da cópia, sem reabrir.
    await ate(app, 'Léo: Escrito por Léo')
    expect(aba(app)).toEqual(['Léo: Escrito por Léo'])
    expect(await resumirDados(conexao)).toMatchObject({ apelido: 'Léo', registros: 1 })
    expect(router.dismissTo).toHaveBeenCalledWith('/')
    expect(sistema.alertas[1]?.titulo).toBe('Cópia restaurada')
  })

  it('não muda o idioma nem o tema deste aparelho', async () => {
    escolher({ tema: 'escuro', textoMaior: true })
    const antes = disco.guardadas
    const app = await comCopia(await copiaDe('Léo'))
    await abrir(app, SENHA)
    await ate(app, 'O idioma do app, o tema')
    await tocar(app, 'Pressable', 'Trocar pelo que está na cópia')
    await responder(0)
    await ate(app, 'Léo: Escrito por Léo')
    expect(disco.guardadas).toBe(antes)
  })

  it('uma segunda pergunta, respondida só depois, não troca de novo', async () => {
    const app = await comCopia(await copiaDe('Léo'))
    await abrir(app, SENHA)
    await ate(app, 'Confira a cópia')
    await tocar(app, 'Pressable', 'Trocar pelo que está na cópia')
    await tocar(app, 'Pressable', 'Trocar pelo que está na cópia')
    await responder(0)
    await ate(app, 'Léo: Escrito por Léo')
    const { perfil } = criarRepositorios(conexao, { novoId: () => 'id', agora: () => AGORA })
    await perfil.guardar({ apelido: 'Leo', faixa: '4_a_5' })
    await responder(1)
    await esperar()
    expect(await apelidoGuardado()).toBe('Leo')
  })

  it('manter o que está no aparelho não troca nada', async () => {
    const app = await comCopia(await copiaDe('Léo'))
    await abrir(app, SENHA)
    await ate(app, 'Confira a cópia')
    await tocar(app, 'Pressable', 'Manter o que está aqui')
    expect(textoDe(app)).toContain('Escolher o arquivo')
    expect(await apelidoGuardado()).toBe('Bia')
  })

  it('com a senha errada, avisa, não muda nada e deixa tentar de novo', async () => {
    const app = await comCopia(await copiaDe('Léo'))
    await abrir(app, 'outra senha qualquer')
    await ate(app, 'A senha não abriu esta cópia.')
    expect(await apelidoGuardado()).toBe('Bia')
    await abrir(app, SENHA)
    await ate(app, 'Confira a cópia')
  })

  it('um arquivo cortado é recusado antes de pedir a senha', async () => {
    const app = await comCopia((await copiaDe('Léo')).slice(0, 100))
    await ate(app, 'Falta uma parte deste arquivo.')
    expect(todos(app, 'TextInput')).toEqual([])
  })

  it('se a troca falhar, avisa e mantém o que havia', async () => {
    const app = await comCopia(await copiaDe('Léo'))
    await abrir(app, SENHA)
    await ate(app, 'Confira a cópia')
    await conexao.execAsync(
      "CREATE TRIGGER falha BEFORE INSERT ON perfil BEGIN SELECT RAISE(ABORT, 'disco cheio'); END",
    )
    await tocar(app, 'Pressable', 'Trocar pelo que está na cópia')
    await responder(0)
    await ate(app, 'Não foi possível trazer a cópia agora.')
    expect(await apelidoGuardado()).toBe('Bia')
    expect(router.dismissTo).not.toHaveBeenCalled()
  })
})

describe('em um aparelho novo, pelas boas-vindas', () => {
  beforeEach(async () => {
    conexao = await banco()
    aparelho.banco = conexao
  })

  async function escolherCopia(texto: string) {
    arquivos.escolherArquivo.mockResolvedValueOnce(await copiaDe('Léo'))
    const app = await abrirApp(Aba, texto)
    await tocar(app, 'Pressable', texto)
    return app
  }

  it('traz a cópia sem passar pelos outros passos', async () => {
    const app = await escolherCopia('Já tenho uma cópia')
    await tocar(app, 'Pressable', 'Escolher o arquivo')
    await escrever(app, 'Senha da cópia', SENHA)
    await tocar(app, 'Pressable', 'Abrir a cópia')
    await ate(app, 'Confira a cópia')
    expect(textoDe(app)).not.toContain('Neste aparelho')
    await tocar(app, 'Pressable', 'Usar esta cópia')
    await ate(app, 'Léo: Escrito por Léo')
    expect(await apelidoGuardado()).toBe('Léo')
    expect(sistema.alertas.map(({ titulo }) => titulo)).toEqual(['Cópia restaurada'])
  })

  it('desistir volta às boas-vindas sem criar nada', async () => {
    const app = await escolherCopia('Já tenho uma cópia')
    arquivos.escolherArquivo.mockReset().mockResolvedValueOnce(null)
    await tocar(app, 'Pressable', 'Escolher o arquivo')
    expect(textoDe(app)).toContain('Escolha o arquivo .focusfoxfun')
    await tocar(app, 'Pressable', 'Fechar')
    expect(todos(app, 'Modal')).toEqual([])
    expect(textoDe(app)).toContain('Começar')
    expect(await resumirDados(conexao)).toBeNull()
  })
})
