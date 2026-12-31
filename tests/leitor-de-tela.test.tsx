import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { TelaAjustes } from '@/features/ajustes/TelaAjustes'
import { TelaApagarTudo } from '@/features/apagar/TelaApagarTudo'
import { TelaBancoIndisponivel } from '@/features/banco/TelaBancoIndisponivel'
import { TelaBoasVindas } from '@/features/boas-vindas/TelaBoasVindas'
import { ContextoDeRecarregar } from '@/features/perfil/useRecarregarDados'
import { TelaGuardarCopia } from '@/features/copia/TelaGuardarCopia'
import { TelaTrazerCopia } from '@/features/copia/TelaTrazerCopia'
import { TelaDiario } from '@/features/diario/TelaDiario'
import { TelaNovoRegistro } from '@/features/diario/TelaNovoRegistro'
import { TelaRegistro } from '@/features/diario/TelaRegistro'
import { TelaExportar } from '@/features/exportar/TelaExportar'
import { TelaInicial } from '@/features/inicio/TelaInicial'
import { TelaJuntos } from '@/features/juntos/TelaJuntos'
import { TelaSessao } from '@/features/juntos/TelaSessao'
import { TelaMicroaula } from '@/features/microaulas/TelaMicroaula'
import { TelaMicroaulas } from '@/features/microaulas/TelaMicroaulas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { TelaResumo } from '@/features/resumo/TelaResumo'
import { TelaSeguranca } from '@/features/seguranca/TelaSeguranca'
import { TOQUE_MINIMO } from '@/design-system/tokens'
import { contraste } from './apoio/contraste'
import { ehVeu, fundoDe } from './apoio/fundo'
import { ComPerfil } from './apoio/perfil'
import { escolher } from './apoio/preferencias'
import { Platform, sistema } from './apoio/react-native'
import {
  desmontarTudo,
  esperarOBanco,
  estiloDe,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from './apoio/renderizar'

// O que dá para conferir sem aparelho em todas as telas de uma vez. O que o leitor diz de verdade, e em que
// ordem, só se vê com o roteiro de docs/design/acessibilidade.md.

const aparelho = vi.hoisted(() => ({
  repositorios: undefined as unknown,
  parametros: {} as Record<string, string>,
}))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  Stack: { Screen: () => null },
  useRouter: () => ({ canGoBack: () => true }),
  useLocalSearchParams: () => aparelho.parametros,
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('@/data/banco/banco', () => ({ abrirBanco: vi.fn() }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/features/banco/PortaDoBanco', () => ({
  useBanco: () => ({}),
  useApagarTudo: () => async () => {},
}))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))
vi.mock('@/data/copia/copia', () => ({}))
vi.mock('@/data/copia/memoria', () => ({}))

let repositorios: Repositorios

beforeEach(async () => {
  escolher()
  Object.assign(sistema, { modo: 'light', anuncios: [], campoComFoco: undefined })
  Platform.OS = 'ios'
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  let ids = 0
  repositorios = criarRepositorios(conexao, {
    novoId: () => `r${++ids}`,
    agora: () => new Date(),
  })
  aparelho.repositorios = repositorios
  // Uma família fictícia, com um pouco de tudo.
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  const [dia, hora] = ['2026-03-09', '08:00']
  for (const observacao of ['Dormiu com o livro.', null]) {
    await repositorios.registros.criar({ tema: 'sono', dia, hora, detalhes: {}, observacao })
  }
  await repositorios.perguntas.criar('Quem pode nos orientar?')
  await repositorios.perguntas.criar('Quando é a próxima conversa?')
  await repositorios.microaulas.tentarHoje('siga-a-curiosidade')
})
afterEach(async () => {
  Platform.OS = 'ios'
  await desmontarTudo()
})

const nada = async () => {}
const BoasVindas = () => <TelaBoasVindas aoTerminar={nada} aoTrazerCopia={() => {}} />
const TrazerCopia = () => (
  <ContextoDeRecarregar value={() => {}}>
    <TelaTrazerCopia />
  </ContextoDeRecarregar>
)
const NaoAbre = () => (
  <TelaBancoIndisponivel
    falha="banco-ilegivel"
    tentando={false}
    aoTentarDeNovo={() => {}}
    aoRecomecar={nada}
  />
)

type Tela = {
  Tela: () => React.ReactNode
  parametros?: Record<string, string>
  /** Os botões a tocar, em ordem, até o estado que interessa. */
  passos?: string[]
  comSessao?: boolean
}

const TELAS: Record<string, Tela> = {
  'Boas-vindas': { Tela: BoasVindas },
  'Boas-vindas, quem': { Tela: BoasVindas, passos: ['Começar', 'Continuar'] },
  'Boas-vindas, conforto': {
    Tela: BoasVindas,
    passos: ['Começar', '2 a 3 anos', 'Continuar'],
  },
  Início: { Tela: TelaInicial },
  'Início, menu': { Tela: TelaInicial, passos: ['Abrir menu'] },
  'Início com sessão': { Tela: TelaInicial, comSessao: true },
  Juntos: { Tela: TelaJuntos },
  'Juntos com sessão': { Tela: TelaJuntos, comSessao: true },
  Sessão: { Tela: TelaSessao, comSessao: true },
  'Sessão em pausa': { Tela: TelaSessao, comSessao: true, passos: ['Fazer uma pausa'] },
  'Fim da sessão': { Tela: TelaSessao, comSessao: true, passos: ['Encerrar a sessão'] },
  Microaulas: { Tela: TelaMicroaulas },
  Microaula: { Tela: TelaMicroaula, parametros: { id: 'siga-a-curiosidade' } },
  'Microaula, ideia': {
    Tela: TelaMicroaula,
    parametros: { id: 'siga-a-curiosidade' },
    passos: ['Continuar', 'Continuar', 'Continuar'],
  },
  Diário: { Tela: TelaDiario },
  'Novo registro sem tema': { Tela: TelaNovoRegistro },
  'Novo registro': { Tela: TelaNovoRegistro, parametros: { tema: 'alimentacao' } },
  'Editar registro': { Tela: TelaRegistro, parametros: { id: 'r1' } },
  'Apagar registro': {
    Tela: TelaRegistro,
    parametros: { id: 'r1' },
    passos: ['Apagar registro'],
  },
  Resumo: { Tela: TelaResumo },
  'Resumo, texto completo': { Tela: TelaResumo, passos: ['Ver o texto completo'] },
  Segurança: { Tela: TelaSeguranca },
  Ajustes: { Tela: TelaAjustes },
  'Mudar perfil': { Tela: TelaAjustes, passos: ['Mudar perfil'] },
  'Guardar uma cópia': { Tela: TelaGuardarCopia, passos: ['Criar a cópia'] },
  'Trazer uma cópia': { Tela: TrazerCopia },
  Exportar: { Tela: TelaExportar, passos: ['Continuar'] },
  'Apagar tudo': { Tela: TelaApagarTudo },
  'Diário que não abre': { Tela: NaoAbre },
}

async function abrir({ Tela, parametros = {}, passos = [], comSessao = false }: Tela) {
  aparelho.parametros = parametros
  if (comSessao) {
    await repositorios.sessoes.comecar(['bolhas', 'bola-ou-livro', 'voa-pipa'])
  }
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil>
        <Tela />
      </ComPerfil>
    </PreferenciasProvider>,
  )
  await esperarOBanco()
  for (const passo of passos) {
    await tocar(tela, 'Pressable', passo)
    await esperarOBanco()
  }
  // Um diálogo aberto tira do leitor o que está atrás.
  return todos(tela, 'Modal')[0] ?? tela
}

describe.each(Object.entries(TELAS))('%s', (_nome, caso) => {
  it.each(['ios', 'android'] as const)('tudo tem nome e papel no %s', async (sistemaAtual) => {
    Platform.OS = sistemaAtual
    const tela = await abrir(caso)
    const alvos = todos(tela, 'Pressable').filter(({ props }) => props.accessible !== false)
    expect(alvos.length).toBeGreaterThan(0)
    for (const alvo of alvos) {
      const nome = nomeDe(alvo)
      expect(nome.trim(), textoDe(alvo)).not.toBe('')
      expect(alvo.props.accessibilityRole, nome).toBeTruthy()
      expect(estiloDe(alvo).minHeight, nome).toBeGreaterThanOrEqual(TOQUE_MINIMO)
      // Quem fala o que lê na tela, com o controle por voz, precisa achar o botão (WCAG 2.5.3).
      const [visivel] = todos(alvo, 'Text').map(textoDe)
      if (visivel) expect(nome).toContain(visivel)
    }
    for (const campo of todos(tela, 'TextInput')) expect(nomeDe(campo).trim()).not.toBe('')
  })

  it('não há dois botões com o mesmo nome', async () => {
    const nomes = todos(await abrir(caso), 'Pressable')
      .filter(({ props }) => props.accessible !== false)
      .map((alvo) => nomeDe(alvo))
    expect(nomes.filter((nome, i) => nomes.indexOf(nome) !== i)).toEqual([])
  })

  it('começa por um título, e nenhum aparece vazio', async () => {
    const titulos = todos(await abrir(caso), 'Text')
      .filter(({ props }) => props.accessibilityRole === 'header')
      .map(textoDe)
    expect(titulos.length).toBeGreaterThan(0)
    for (const titulo of titulos) expect(titulo.trim()).not.toBe('')
  })

  it.each(['light', 'dark'] as const)('contraste AA de todo texto no modo %s', async (modo) => {
    sistema.modo = modo
    const tela = await abrir(caso)
    for (const texto of todos(tela, 'Text')) {
      // A folha da prévia é um desenho do papel, sempre branca. O texto completo tem a letra do app.
      if (texto.props.allowFontScaling === false) continue
      const cor = estiloDe(texto).color as string
      for (const pressed of [false, true]) {
        const fundo = fundoDe(texto, pressed)
        if (!ehVeu(texto)) expect(contraste(cor, fundo), textoDe(texto)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

describe('o que muda na tela sem o foco sair do lugar é dito', () => {
  /** No Android, quem lê é a região viva que tem o texto. */
  const lidos = (tela: Awaited<ReturnType<typeof abrir>>) =>
    todos(tela, 'View')
      .filter(({ props }) => props.accessibilityLiveRegion === 'polite')
      .map(textoDe)

  it('Outra combinação diz as três novas, nos dois sistemas', async () => {
    for (const sistemaAtual of ['ios', 'android'] as const) {
      Platform.OS = sistemaAtual
      const tela = await abrir({ Tela: TelaJuntos, passos: ['Outra combinação'] })
      const [trio] = todos(tela, 'View').filter((no) => textoDe(no).startsWith('Para esta sessão'))
      const titulos = sistema.anuncios.at(-1)!.split('. ')
      expect(titulos).toHaveLength(3)
      for (const titulo of titulos) expect(textoDe(trio!)).toContain(titulo)
    }
  })

  it('um filtro sem registros', async () => {
    const tela = await abrir({ Tela: TelaDiario, passos: ['Banheiro, Filtrar por tema'] })
    expect(sistema.anuncios).toEqual(['Nenhum registro por aqui.'])
    expect(lidos(tela)).toContain('Nenhum registro por aqui.')
  })

  it('uma pergunta adicionada, e outra em seguida', async () => {
    const tela = await abrir({ Tela: TelaResumo })
    for (const texto of ['Primeira?', 'Segunda?']) {
      const { onChangeText } = todos(tela, 'TextInput')[0]!.props
      await act(async () => (onChangeText as (texto: string) => void)(texto))
      await tocar(tela, 'Pressable', 'Adicionar')
      await esperarOBanco()
    }
    expect(sistema.anuncios).toEqual(['Pergunta adicionada.', 'Pergunta adicionada.'])
    expect(lidos(tela)).toContain('Pergunta adicionada.')
  })

  it('o fim da sessão', async () => {
    const tela = await abrir(TELAS['Fim da sessão']!)
    expect(sistema.anuncios.at(-1)).toBe('Agora, longe da tela')
    expect(lidos(tela)).toContain('Agora, longe da tela')
  })
})

it('uma senha recusada leva o foco ao campo que precisa mudar', async () => {
  const tela = await abrir({ Tela: TelaGuardarCopia, passos: ['Criar a cópia'] })
  expect(sistema.campoComFoco).toBe('Crie uma senha para a cópia')
  const { onChangeText } = todos(tela, 'TextInput')[0]!.props
  await act(async () => (onChangeText as (texto: string) => void)('girafa azul no telhado'))
  await tocar(tela, 'Pressable', 'Criar a cópia')
  expect(sistema.campoComFoco).toBe('Escreva a senha de novo')
})
