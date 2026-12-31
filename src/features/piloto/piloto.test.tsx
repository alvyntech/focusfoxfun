import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import type { Perfil } from '@/domain/perfil'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { TEXTOS_DO_PILOTO } from '@/locales/piloto/index.piloto'
import { avisos, recomecarAvisos, tocarNoAviso } from '../../../tests/apoio/expo-notifications'
import { larguraDe, medir } from '../../../tests/apoio/medir'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { mudarSituacaoDoApp, sistema } from '../../../tests/apoio/react-native'
import {
  achar,
  desmontarTudo,
  estaMarcada,
  esperarOBanco,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import * as pecas from './pecas'
import * as pecasDoPiloto from './pecas.piloto'

vi.hoisted(() => (process.env.EXPO_PUBLIC_EMAIL_DO_PILOTO = 'piloto@ficticio.test'))
const { TelaMensagemDaSemana } = await import('./TelaMensagemDaSemana.piloto')
const { CartaoDoLembrete, EscutaDoLembrete } = pecasDoPiloto

const aparelho = vi.hoisted(() => ({
  repositorios: undefined as unknown,
  ate: undefined as string | undefined,
  navigate: vi.fn(),
}))
vi.mock('expo-router', async () => {
  const router = { navigate: aparelho.navigate, canGoBack: () => true, back: () => {} }
  return {
    ...(await import('../../../tests/apoio/foco')),
    useRouter: () => router,
    useLocalSearchParams: () => ({ ate: aparelho.ate }),
  }
})
vi.mock(
  '@/data/lembrete/expo-notifications.piloto',
  () => import('../../../tests/apoio/expo-notifications'),
)
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

const { lembrete, mensagem } = TEXTOS_DO_PILOTO['pt-BR']
let conexao: Conexao
let repositorios: Repositorios
let agora: Date

beforeEach(async () => {
  escolher()
  recomecarAvisos()
  aparelho.navigate.mockClear()
  Object.assign(aparelho, { ate: undefined })
  Object.assign(sistema, { linksAbertos: [], naoAbreLinks: false })
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 16, 20) })
  conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  repositorios = criarRepositorios(conexao, { novoId: () => `id-${++ultimo}`, agora: () => agora })
  aparelho.repositorios = repositorios
})
afterEach(async () => {
  await desmontarTudo()
  vi.useRealTimers()
  Object.assign(sistema, { largura: 360, fontScale: 1 })
})

async function abrir(elemento: React.ReactNode, perfil?: Perfil) {
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil perfil={perfil}>{elemento}</ComPerfil>
    </PreferenciasProvider>,
  )
  await esperarOBanco()
  return tela
}
type Tela = Awaited<ReturnType<typeof abrir>>
const tocarE = async (tela: Tela, nome: string) => {
  await tocar(tela, 'Pressable', nome)
  await esperarOBanco()
}
const ligado = (tela: Tela) => estaMarcada(achar(tela, 'Pressable', lembrete.ligar))

async function usarNosDias() {
  await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  for (const dia of [9, 10, 12, 16]) {
    agora = new Date(2027, 0, dia, 12)
    await repositorios.registros.criar({
      ...{ tema: 'sono', dia: `2027-01-${String(dia).padStart(2, '0')}`, hora: '10:00' },
      ...{ detalhes: {}, observacao: 'Texto particular' },
    })
  }
  await repositorios.sessoes.comecar(['bolhas', 'b', 'c'])
  await repositorios.sessoes.marcar(0, 'feita')
  await repositorios.sessoes.encerrar()
}

it('fora do piloto, as peças existem e não mostram nada', async () => {
  expect(Object.keys(pecas).sort()).toEqual(Object.keys(pecasDoPiloto).sort())
  expect(textoDe(await renderizar(<pecas.CartaoDoLembrete />))).toBe('')
  expect(textoDe(await renderizar(<pecas.EscutaDoLembrete />))).toBe('')
})

it('começa desligado, explica antes, e só pergunta ao aparelho depois do toque', async () => {
  const tela = await abrir(<CartaoDoLembrete />)
  expect(ligado(tela)).toBe(false)
  expect(textoDe(tela)).toContain(lembrete.explicacao)
  expect(textoDe(tela)).toContain(lembrete.permissao)
  expect(avisos.perguntas).toBe(0)

  await tocarE(tela, lembrete.ligar)
  expect(avisos.perguntas).toBe(1)
  expect(ligado(tela)).toBe(true)
  expect([...avisos.marcados.keys()][0]).toBe('2027-01-22')

  await tocarE(tela, lembrete.ligar)
  expect(ligado(tela)).toBe(false)
  expect(avisos.marcados.size).toBe(0)
})

it('recusar não marca nada, e a mensagem continua ao alcance', async () => {
  avisos.vaiResponder = 'nao'
  const tela = await abrir(<CartaoDoLembrete />)
  await tocarE(tela, lembrete.ligar)
  expect(ligado(tela)).toBe(false)
  expect(avisos.marcados.size).toBe(0)
  expect(textoDe(tela)).toContain(lembrete.recusou)
  await tocarE(tela, lembrete.verMensagem)
  expect(aparelho.navigate).toHaveBeenCalledExactlyOnceWith('/mensagem-da-semana')
})

it('se o aparelho não marcar, avisa e continua desligado', async () => {
  avisos.cabem = 0
  const tela = await abrir(<CartaoDoLembrete />)
  await tocarE(tela, lembrete.ligar)
  expect(ligado(tela)).toBe(false)
  expect(textoDe(tela)).toContain(lembrete.falhou)
})

it('percebe quando a permissão muda nos ajustes do aparelho', async () => {
  const tela = await abrir(<CartaoDoLembrete />)
  await tocarE(tela, lembrete.ligar)
  avisos.permissao = 'nao'
  await act(async () => mudarSituacaoDoApp('active'))
  await esperarOBanco()
  expect(ligado(tela)).toBe(false)
})

it('tocar no aviso abre a mensagem daquela semana, também com o app fechado', async () => {
  tocarNoAviso('2027-01-16')
  await abrir(<EscutaDoLembrete />)
  const rota = (ate: string) => [{ pathname: '/mensagem-da-semana', params: { ate } }]
  expect(aparelho.navigate.mock.calls).toEqual([rota('2027-01-16')])
  await act(async () => tocarNoAviso('2027-01-23'))
  expect(aparelho.navigate.mock.calls.at(-1)).toEqual(rota('2027-01-23'))
})

it('trocar o idioma do app troca o texto dos avisos marcados', async () => {
  const tela = await abrir(
    <>
      <EscutaDoLembrete />
      <CartaoDoIdioma />
      <CartaoDoLembrete />
    </>,
  )
  await tocarE(tela, lembrete.ligar)
  await tocarE(tela, 'English (Canada)')
  const textos = [...avisos.marcados.values()].map(({ content }) => content.body)
  expect(textos).toEqual(Array(4).fill('FocusFoxFun: how was your week?'))
})

const TEXTO = `Semana: 10 de jan. de 2027 a 16 de jan. de 2027
Dias de uso: 3
Sessões de Juntos: 1

Como foi?`

it('a mensagem leva só as contagens da semana e vai para o endereço do piloto', async () => {
  await usarNosDias()
  // Aberta dois dias depois, ainda conta a semana do aviso.
  aparelho.ate = '2027-01-16'
  vi.setSystemTime(new Date(2027, 0, 18, 9))
  const tela = await abrir(<TelaMensagemDaSemana />)
  expect(achar(tela, 'Text', TEXTO).props.selectable).toBe(true)
  expect(sistema.linksAbertos).toEqual([])

  await tocarE(tela, mensagem.abrir)
  expect(sistema.linksAbertos).toHaveLength(1)
  const link = new URL(sistema.linksAbertos[0]!)
  expect(link.protocol + link.pathname).toBe('mailto:piloto@ficticio.test')
  expect(link.searchParams.get('subject')).toBe('FocusFoxFun: como foi a semana?')
  expect(link.searchParams.get('body')).toBe(`${TEXTO}\n`.replaceAll('\n', '\r\n'))
  for (const particular of ['Lia', 'Texto particular', 'sono', 'Sono'])
    expect(decodeURIComponent(link.href)).not.toContain(particular)
})

it('abrir e mandar a mensagem não escreve nada no banco', async () => {
  await usarNosDias()
  const escrever = vi.spyOn(conexao, 'runAsync')
  await tocarE(await abrir(<TelaMensagemDaSemana />), mensagem.abrir)
  expect(escrever).not.toHaveBeenCalled()
})

it('abaixo de 2 anos, não fala de Juntos', async () => {
  const tela = await abrir(<TelaMensagemDaSemana />, { apelido: null, faixa: 'abaixo_de_2' })
  expect(textoDe(tela)).toContain('Dias de uso: 0')
  expect(textoDe(tela)).not.toContain('Juntos')
})

it('sem programa de e-mail, mostra o endereço para copiar', async () => {
  sistema.naoAbreLinks = true
  const tela = await abrir(<TelaMensagemDaSemana />)
  await tocarE(tela, mensagem.abrir)
  expect(textoDe(tela)).toContain(mensagem.naoAbriu)
  expect(achar(tela, 'Text', 'piloto@ficticio.test').props.selectable).toBe(true)
})

it.each(['pt-BR', 'en-CA'] as const)(
  'em %s, em 320 px, nenhuma palavra se parte com a letra em 2x',
  async (idioma) => {
    escolher({ idioma })
    Object.assign(sistema, { largura: 320, fontScale: 2 })
    const cartao = (
      <TelaEmpilhada titulo="">
        <CartaoDoLembrete />
      </TelaEmpilhada>
    )
    for (const elemento of [<TelaMensagemDaSemana key="tela" />, cartao]) {
      const tela = await abrir(elemento)
      const caixa = medir(todos(tela, 'SafeAreaView')[0]!, {
        ...{ largura: 320, altura: 568, fontScale: 2 },
      })
      for (const no of todos(tela, 'Text')) {
        const { esquerda, direita } = caixa(no)
        for (const palavra of textoDe(no).split(/\s+/))
          expect(larguraDe(palavra, no, 2), palavra).toBeLessThanOrEqual(direita - esquerda + 0.1)
      }
    }
  },
)
