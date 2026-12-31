import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { DETALHES, TEMAS_DO_DIARIO, type TemaDoDiario } from '@/domain/registro'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { aberturas } from '../../../tests/apoio/datetimepicker'
import { mudarFoco } from '../../../tests/apoio/foco'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { Platform } from '../../../tests/apoio/react-native'
import {
  achar,
  desmontarTudo,
  estaMarcada,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import { TelaInicial } from '../inicio/TelaInicial'
import { TelaDiario } from './TelaDiario'
import { TelaNovoRegistro } from './TelaNovoRegistro'
import { TelaRegistro } from './TelaRegistro'

const app = vi.hoisted(() => ({
  repositorios: undefined as unknown,
  parametros: {} as Record<string, string>,
  router: { canGoBack: () => true, back: vi.fn(), navigate: vi.fn(), dismissTo: vi.fn() },
}))
vi.mock('expo-router', async () => ({
  ...(await import('../../../tests/apoio/foco')),
  useRouter: () => app.router,
  useLocalSearchParams: () => app.parametros,
}))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({ useRepositorios: () => app.repositorios }))

const AGORA = new Date(2026, 2, 10, 14, 5)
let repositorios: Repositorios

const abrir = (Tela: () => React.ReactNode, parametros: Record<string, string> = {}) => {
  app.parametros = parametros
  return renderizar(
    <PreferenciasProvider>
      <ComPerfil>{createElement(Tela)}</ComPerfil>
    </PreferenciasProvider>,
  )
}
const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
const salvar = async (tela: Parameters<typeof todos>[0]) => {
  await tocar(tela, 'Pressable', 'Salvar')
  await esperar()
}
const escrever = (tela: Parameters<typeof todos>[0], texto: string) =>
  act(async () =>
    (todos(tela, 'TextInput')[0]!.props.onChangeText as (texto: string) => void)(texto),
  )

beforeEach(async () => {
  vi.useFakeTimers({ now: AGORA, toFake: ['Date'] })
  vi.clearAllMocks()
  escolher()
  mudarFoco(true)
  aberturas.length = 0
  Platform.OS = 'android'
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  repositorios = criarRepositorios(conexao, {
    novoId: () => `id-${++ultimo}`,
    agora: () => new Date(),
  })
  app.repositorios = repositorios
})
afterEach(async () => {
  await desmontarTudo()
  Platform.OS = 'ios'
  vi.useRealTimers()
})

describe('dois toques', () => {
  it.each([
    ['Diário', TelaDiario],
    ['Início', TelaInicial],
  ])('o primeiro, em %s, abre o tema', async (_nome, Tela) => {
    const tela = await abrir(Tela)
    await esperar()
    for (const [nome, tema] of [
      ['Sono', 'sono'],
      ['Alimentação', 'alimentacao'],
      ['Banheiro', 'banheiro'],
      ['Momento difícil', 'momento_dificil'],
      ['Momento bom', 'momento_bom'],
    ]) {
      await tocar(tela, 'Pressable', nome!)
      expect(app.router.navigate).toHaveBeenLastCalledWith({
        pathname: '/novo-registro',
        params: { tema },
      })
    }
  })

  it.each(TEMAS_DO_DIARIO)('o segundo guarda %s com a data e a hora de agora', async (tema) => {
    await salvar(await abrir(TelaNovoRegistro, { tema }))
    expect(await repositorios.registros.listar()).toEqual([
      { id: 'id-1', tema, dia: '2026-03-10', hora: '14:05', detalhes: {}, observacao: null },
    ])
    expect(app.router.dismissTo).toHaveBeenCalledExactlyOnceWith('/diario')
  })

  it('o Diário confirma, e o aviso some ao sair da aba', async () => {
    const tela = await abrir(TelaDiario)
    await act(async () => mudarFoco(false))
    await salvar(await abrir(TelaNovoRegistro, { tema: 'sono' }))
    expect(textoDe(tela)).not.toContain('Registro salvo.')
    await act(async () => mudarFoco(true))
    expect(textoDe(tela)).toContain('Registro salvo.')
    await act(async () => mudarFoco(false))
    await act(async () => mudarFoco(true))
    expect(textoDe(tela)).not.toContain('Registro salvo.')
  })

  it('dois toques seguidos em Salvar guardam um registro só', async () => {
    const tela = await abrir(TelaNovoRegistro, { tema: 'sono' })
    const guardar = achar(tela, 'Pressable', 'Salvar').props.onPress as () => void
    await act(async () => {
      guardar()
      guardar()
    })
    await esperar()
    expect(await repositorios.registros.listar()).toHaveLength(1)
  })
})

it.each([undefined, 'inexistente'])('com o tema %s na rota, a tela pergunta qual', async (tema) => {
  const tela = await abrir(TelaNovoRegistro, tema ? { tema } : {})
  expect(textoDe(tela)).toContain('O que você quer registrar?')
  await tocar(tela, 'Pressable', 'Banheiro')
  await salvar(tela)
  expect(await repositorios.registros.listar()).toMatchObject([{ tema: 'banheiro' }])
})

describe('detalhes e observação', () => {
  it.each(TEMAS_DO_DIARIO)('%s mostra todos os grupos, com nome', async (tema) => {
    const tela = await abrir(TelaNovoRegistro, { tema })
    const fichas = todos(tela, 'Pressable').filter((no) => estaMarcada(no) !== undefined)
    expect(fichas).toHaveLength(Object.values(DETALHES[tema]).flat().length)
    expect(fichas.map(textoDe)).not.toContain('')
    expect(fichas.some(estaMarcada)).toBe(false)
  })

  it('guarda uma escolha por grupo, e tocar de novo desmarca', async () => {
    const tela = await abrir(TelaNovoRegistro, { tema: 'alimentacao' })
    for (const nome of ['Almoço', 'Jantar', 'Provou', 'Provou'])
      await tocar(tela, 'Pressable', nome)
    expect(estaMarcada(achar(tela, 'Pressable', 'Jantar'))).toBe(true)
    expect(estaMarcada(achar(tela, 'Pressable', 'Almoço'))).toBe(false)
    await escrever(tela, ' Comeu com a avó. ')
    await salvar(tela)
    expect(await repositorios.registros.listar()).toMatchObject([
      { detalhes: { refeicao: 'jantar' }, observacao: 'Comeu com a avó.' },
    ])
  })

  it('nenhuma nota faz aparecer um alerta ou uma recomendação', async () => {
    const tela = await abrir(TelaNovoRegistro, { tema: 'momento_dificil' })
    const antes = textoDe(tela)
    const nota = 'Caiu, bateu a cabeça, convulsão, emergência, 911.'
    await escrever(tela, nota)
    expect(textoDe(tela)).toBe(antes)
    expect(todos(tela, 'Modal')).toEqual([])
    await tocar(tela, 'Pressable', 'Mais de 15 min')
    await salvar(tela)
    expect(todos(tela, 'Modal')).toEqual([])
    const diario = await abrir(TelaDiario)
    expect(todos(diario, 'Modal')).toEqual([])
    await esperar()
    expect(textoDe(diario)).toContain(nota)
    expect(textoDe(diario).replace(nota, '')).not.toMatch(/911|médic|procure|ligue|atenção/i)
  })
})

describe('o momento', () => {
  it('no Android, o calendário só vai até hoje', async () => {
    const tela = await abrir(TelaNovoRegistro, { tema: 'sono' })
    await tocar(tela, 'Pressable', 'Hoje. Data')
    const { mode, maximumDate, onValueChange } = aberturas.at(-1)!
    expect([mode, maximumDate]).toEqual(['date', new Date(2026, 2, 10, 12)])
    await act(async () => onValueChange(null, new Date(2026, 2, 8, 23, 59)))
    await salvar(tela)
    expect(await repositorios.registros.listar()).toMatchObject([{ dia: '2026-03-08' }])
  })

  it('uma hora que ainda não chegou não é guardada, e corrigir tira o erro', async () => {
    const tela = await abrir(TelaNovoRegistro, { tema: 'sono' })
    await tocar(tela, 'Pressable', '14:05. Hora')
    const { mode, value, onValueChange } = aberturas.at(-1)!
    expect([mode, value]).toEqual(['time', AGORA])
    await act(async () => onValueChange(null, new Date(2026, 2, 10, 14, 6)))
    await salvar(tela)
    expect(textoDe(tela)).toContain('Este momento ainda não chegou.')
    expect(await repositorios.registros.listar()).toEqual([])

    await act(async () => onValueChange(null, new Date(2026, 2, 10, 7, 30)))
    expect(textoDe(tela)).not.toContain('Este momento ainda não chegou.')
    await salvar(tela)
    expect(await repositorios.registros.listar()).toMatchObject([{ hora: '07:30' }])
  })

  it('no iPhone, a data só muda ao confirmar', async () => {
    Platform.OS = 'ios'
    const tela = await abrir(TelaNovoRegistro, { tema: 'sono' })
    await tocar(tela, 'Pressable', 'Hoje. Data')
    const [calendario] = todos(tela, 'DateTimePicker')
    expect(calendario!.props.maximumDate).toEqual(new Date(2026, 2, 10, 12))
    const mudar = calendario!.props.onValueChange as (evento: unknown, data: Date) => void
    await act(async () => mudar(null, new Date(2026, 2, 1, 12)))
    achar(tela, 'Pressable', 'Hoje. Data')
    await tocar(tela, 'Pressable', 'Usar')
    achar(tela, 'Pressable', '1º de mar. de 2026. Data')
  })
})

it('se não guardar, diz e mantém o que foi escrito', async () => {
  const criar = vi.fn().mockRejectedValueOnce(new Error('disco cheio'))
  app.repositorios = { ...repositorios, registros: { ...repositorios.registros, criar } }
  const tela = await abrir(TelaNovoRegistro, { tema: 'sono' })
  await escrever(tela, 'Dormiu no carro.')
  await salvar(tela)
  expect(textoDe(tela)).toContain('Não foi possível salvar agora.')
  expect(todos(tela, 'TextInput')[0]!.props.value).toBe('Dormiu no carro.')
  expect(app.router.dismissTo).not.toHaveBeenCalled()
  await salvar(tela)
  expect(criar).toHaveBeenCalledTimes(2)
  expect(app.router.dismissTo).toHaveBeenCalledOnce()
})

describe('a lista', () => {
  const criar = (tema: TemaDoDiario, dia: string, hora: string, observacao: string) =>
    repositorios.registros.criar({ tema, dia, hora, detalhes: {}, observacao })
  const linhas = (tela: Parameters<typeof todos>[0]) =>
    todos(tela, 'Pressable')
      .filter(({ props }) => props.accessibilityHint === 'Abre para editar ou apagar')
      .map(textoDe)
  const abrirDiario = async () => {
    const tela = await abrir(TelaDiario)
    await esperar()
    return tela
  }
  /** Abre um registro por cima do Diário, como a pilha faz, sem desmontar a aba. */
  const abrirRegistro = async (id: string) => {
    await act(async () => mudarFoco(true))
    const tela = await abrir(TelaRegistro, { id })
    await esperar()
    return tela
  }

  beforeEach(async () => {
    await criar('sono', '2026-03-09', '21:00', 'Ontem à noite.')
    await criar('banheiro', '2025-12-31', '08:00', 'Ano passado.')
    await criar('momento_bom', '2026-03-10', '07:00', 'Hoje cedo.')
    await criar('sono', '2026-03-10', '13:00', 'Hoje à tarde.')
  })

  it('vai do mais novo ao mais antigo, com quando foi', async () => {
    expect(linhas(await abrirDiario())).toEqual([
      'SonoHoje · 13:00Hoje à tarde.',
      'Momento bomHoje · 07:00Hoje cedo.',
      'SonoOntem · 21:00Ontem à noite.',
      'Banheiro31 de dez. de 2025 · 08:00Ano passado.',
    ])
  })

  it('filtra por tema e volta a mostrar todos', async () => {
    const tela = await abrirDiario()
    const filtrar = async (nome: string) => {
      const ficha = todos(tela, 'Pressable').find(
        (no) => estaMarcada(no) !== undefined && textoDe(no) === nome,
      )
      await act(async () => (ficha!.props.onPress as () => void)())
      await esperar()
    }
    await filtrar('Sono')
    expect(linhas(tela)).toHaveLength(2)
    await filtrar('Alimentação')
    expect(linhas(tela)).toEqual([])
    expect(textoDe(tela)).toContain('experimente outro filtro')
    await filtrar('Todos')
    expect(linhas(tela)).toHaveLength(4)

    // Um registro novo de outro tema não pode nascer escondido pelo filtro.
    await filtrar('Alimentação')
    await act(async () => mudarFoco(false))
    await salvar(await abrir(TelaNovoRegistro, { tema: 'banheiro' }))
    await act(async () => mudarFoco(true))
    await esperar()
    expect(linhas(tela)[0]).toBe('BanheiroHoje · 14:05')
  })

  it('vazio, diz isso só depois de ler', async () => {
    for (const { id } of await repositorios.registros.listar())
      await repositorios.registros.apagar(id)
    const ler = vi.spyOn(repositorios.registros, 'listar')
    let terminar = () => {}
    ler.mockReturnValueOnce(new Promise((seguir) => (terminar = () => seguir([]))))
    const tela = await abrir(TelaDiario)
    expect(textoDe(tela)).not.toContain('Nenhum registro por aqui.')
    await act(async () => terminar())
    expect(textoDe(tela)).toContain('Nenhum registro por aqui.')
    expect(textoDe(tela)).not.toContain('outro filtro')
  })

  it('se não der para ler, não diz que está vazio', async () => {
    vi.spyOn(repositorios.registros, 'listar').mockRejectedValueOnce(new Error('sem leitura'))
    const tela = await abrirDiario()
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(textoDe(tela)).not.toContain('Nenhum registro por aqui.')
    await tocar(tela, 'Pressable', 'Tentar de novo')
    await esperar()
    expect(linhas(tela)).toHaveLength(4)
  })

  it('usa a lista que só monta o que está perto da tela', async () => {
    expect(todos(await abrirDiario(), 'FlatList')).toHaveLength(1)
  })

  it('um registro editado muda na lista sem reabrir o app', async () => {
    const diario = await abrirDiario()
    const registro = await abrirRegistro('id-4')
    expect(todos(registro, 'TextInput')[0]!.props.value).toBe('Hoje à tarde.')
    await escrever(registro, 'Corrigido.')
    await tocar(registro, 'Pressable', 'Acordou')
    await salvar(registro)
    expect(app.router.dismissTo).toHaveBeenCalledExactlyOnceWith('/diario')
    await act(async () => mudarFoco(false))
    await act(async () => mudarFoco(true))
    await esperar()
    expect(linhas(diario)[0]).toBe('SonoHoje · 13:00AcordouCorrigido.')
    expect(linhas(diario)).toHaveLength(4)
    expect(textoDe(diario)).toContain('Registro atualizado.')
  })

  it('apagar pede confirmação, e cancelar não apaga', async () => {
    const diario = await abrirDiario()
    const registro = await abrirRegistro('id-4')
    await tocar(registro, 'Pressable', 'Apagar registro')
    expect(textoDe(todos(registro, 'Modal')[0]!)).toContain('Sono · Hoje · 13:00')
    await tocar(registro, 'Pressable', 'Cancelar')
    expect(todos(registro, 'Modal')).toEqual([])
    expect(await repositorios.registros.listar()).toHaveLength(4)

    await tocar(registro, 'Pressable', 'Apagar registro')
    await tocar(todos(registro, 'Modal')[0]!, 'Pressable', 'Apagar')
    await esperar()
    expect(app.router.dismissTo).toHaveBeenCalledExactlyOnceWith('/diario')
    await act(async () => mudarFoco(false))
    await act(async () => mudarFoco(true))
    await esperar()
    expect(linhas(diario)).toHaveLength(3)
    expect(textoDe(diario)).toContain('Registro apagado.')
  })

  it('se não apagar, diz e continua na tela', async () => {
    vi.spyOn(repositorios.registros, 'apagar').mockRejectedValueOnce(new Error('disco cheio'))
    const registro = await abrirRegistro('id-4')
    await tocar(registro, 'Pressable', 'Apagar registro')
    await tocar(todos(registro, 'Modal')[0]!, 'Pressable', 'Apagar')
    await esperar()
    expect(textoDe(registro)).toContain('Não foi possível apagar agora.')
    expect(app.router.dismissTo).not.toHaveBeenCalled()
  })

  it('um registro que não existe mais não abre um formulário vazio', async () => {
    const registro = await abrirRegistro('apagado')
    expect(textoDe(registro)).toContain('Este registro não está mais no diário.')
    expect(todos(registro, 'TextInput')).toEqual([])
  })
})
