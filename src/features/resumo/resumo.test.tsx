import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { listarBrincadeiras } from '@/conteudo'
import { TelaRegistro } from '@/features/diario/TelaRegistro'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { mudarFoco } from '../../../tests/apoio/foco'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { Share } from '../../../tests/apoio/react-native'
import {
  achar,
  desmontarTudo,
  estaMarcada,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import { TelaResumo } from './TelaResumo'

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
const { compartilharPdf, setStringAsync } = vi.hoisted(() => ({
  compartilharPdf: vi.fn(),
  setStringAsync: vi.fn(),
}))
vi.mock('./pdf', () => ({ compartilharPdf }))
vi.mock('expo-clipboard', () => ({ setStringAsync }))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({ useRepositorios: () => app.repositorios }))

type Tela = Awaited<ReturnType<typeof renderizar>>
const NOTA = 'Fez uma ponte com dois livros no lanche.'
let repositorios: Repositorios

const esperar = () => act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
const abrir = async (Componente: () => React.ReactNode, parametros = {}) => {
  app.parametros = parametros
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil>{createElement(Componente)}</ComPerfil>
    </PreferenciasProvider>,
  )
  await esperar()
  return tela
}
const tocarEEsperar = async (tela: Parameters<typeof todos>[0], nome: string) => {
  await tocar(tela, 'Pressable', nome)
  await esperar()
}
const escrever = (tela: Parameters<typeof todos>[0], texto: string) =>
  act(async () =>
    (todos(tela, 'TextInput')[0]!.props.onChangeText as (texto: string) => void)(texto),
  )
const voltarAoResumo = async () => {
  await act(async () => mudarFoco(false))
  await act(async () => mudarFoco(true))
  await esperar()
}
const criar = (dia: string, observacao: string) =>
  repositorios.registros.criar({
    ...{ tema: 'momento_bom', dia, hora: '10:15' },
    ...{ detalhes: { contexto: 'brincadeira' }, observacao },
  })

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 2, 14, 23, 30), toFake: ['Date'] })
  vi.clearAllMocks()
  escolher()
  mudarFoco(true)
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
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('o conteúdo', () => {
  it('traz o registro de 13 dias e deixa o de 14 fora', async () => {
    await criar('2026-03-01', 'Treze dias.')
    await criar('2026-02-28', 'Catorze dias.')
    const texto = textoDe(await abrir(TelaResumo))
    expect(texto).toContain('Treze dias.')
    expect(texto).not.toContain('Catorze dias.')
    expect(texto).toContain('Momento bom: 1')
  })

  it('acompanha a virada do dia com o app aberto', async () => {
    await criar('2026-03-01', 'Treze dias.')
    const tela = await abrir(TelaResumo)
    vi.setSystemTime(new Date(2026, 2, 15, 0, 1))
    await voltarAoResumo()
    expect(textoDe(tela)).not.toContain('Treze dias.')
    expect(textoDe(tela)).toContain('2 de mar. de 2026 – 15 de mar. de 2026')
  })

  it('à meia-noite, o período anda com a tela aberta e a pergunta começada continua', async () => {
    await criar('2026-03-01', 'Treze dias.')
    vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    const aberta = await renderizar(
      <PreferenciasProvider>
        <ComPerfil>{createElement(TelaResumo)}</ComPerfil>
      </PreferenciasProvider>,
    )
    await act(async () => void (await vi.advanceTimersByTimeAsync(5)))
    expect(textoDe(aberta)).toContain('Treze dias.')
    await escrever(aberta, 'Pela metade')
    await act(async () => void (await vi.advanceTimersByTimeAsync(31 * 60_000)))
    expect(textoDe(aberta)).not.toContain('Treze dias.')
    expect(todos(aberta, 'TextInput')[0]!.props.value).toBe('Pela metade')
  })

  it('não traz sessões nem brincadeiras', async () => {
    await repositorios.perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
    const antes = textoDe(await abrir(TelaResumo))
    const brincadeiras = listarBrincadeiras('2_a_3', 'pt-BR').slice(0, 3)
    const [a, b, c] = brincadeiras.map(({ id }) => id) as [string, string, string]
    await repositorios.sessoes.comecar([a, b, c])
    await repositorios.sessoes.marcar(0, 'feita')
    await repositorios.sessoes.encerrar()
    expect(await repositorios.sessoes.listar()).toHaveLength(1)
    const depois = textoDe(await abrir(TelaResumo))
    expect(depois).toBe(antes)
    for (const { titulo } of brincadeiras) expect(depois).not.toContain(titulo)
  })

  it('não desenha gráfico nem compara', async () => {
    await criar('2026-03-14', NOTA)
    const tela = await abrir(TelaResumo)
    const folha = todos(tela, 'View').filter((no) =>
      textoDe(no).startsWith('Resumo para a consulta'),
    )
    expect(folha).not.toEqual([])
    expect(todos(folha[0]!, 'Svg')).toEqual([])
    expect(textoDe(tela)).not.toMatch(
      /%|média|a mais|a menos|melhor|pior|esperado|normal|aument|diminu/i,
    )
  })

  it('um registro editado ou apagado no Diário muda aqui sem reabrir o app', async () => {
    const { id } = await criar('2026-03-14', NOTA)
    const resumo = await abrir(TelaResumo)
    expect(textoDe(resumo)).toContain(NOTA)

    const registro = await abrir(TelaRegistro, { id })
    await escrever(registro, 'Texto corrigido.')
    await tocarEEsperar(registro, 'Salvar')
    await voltarAoResumo()
    expect(textoDe(resumo)).toContain('Texto corrigido.')
    expect(textoDe(resumo)).not.toContain(NOTA)

    const outra = await abrir(TelaRegistro, { id })
    await tocar(outra, 'Pressable', 'Apagar registro')
    await tocarEEsperar(todos(outra, 'Modal')[0]!, 'Apagar')
    await voltarAoResumo()
    expect(textoDe(resumo)).not.toContain('Texto corrigido.')
    expect(textoDe(resumo)).toContain('Momento bom: 0')
  })

  it('se não der para ler, diz e não mostra um resumo vazio', async () => {
    vi.spyOn(repositorios.perguntas, 'listar').mockRejectedValueOnce(new Error('sem leitura'))
    const tela = await abrir(TelaResumo)
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(textoDe(tela)).not.toContain('Nenhum registro no período.')
    await tocarEEsperar(tela, 'Tentar de novo')
    expect(textoDe(tela)).toContain('Nenhum registro no período.')
  })
})

describe('o idioma do documento', () => {
  const opcao = (tela: Tela, nome: string) => achar(tela, 'Pressable', nome)

  it('segue o do app até o adulto escolher, e mantém as notas no original', async () => {
    await criar('2026-03-14', NOTA)
    await repositorios.perguntas.criar('Quem pode nos orientar?')
    const tela = await abrir(TelaResumo)
    expect(estaMarcada(opcao(tela, 'Português (Brasil)'))).toBe(true)
    expect(textoDe(tela)).toContain('14 de mar. · 10:15 · Momento bom · Brincadeira')

    await tocarEEsperar(tela, 'English (Canada)')
    expect(estaMarcada(opcao(tela, 'English (Canada)'))).toBe(true)
    await tocar(tela, 'Pressable', 'Ver o texto completo')
    const texto = textoDe(tela)
    expect(texto).toContain('Appointment summary')
    expect(texto).toContain(`Mar 14 · 10:15\u00a0a.m. · Good moment · Play · ${NOTA}`)
    expect(texto).toContain('Quem pode nos orientar?')
    // A interface continua no idioma do app.
    expect(texto).toContain('Idioma do resumo')
    expect(await repositorios.ajustes.ler()).toMatchObject({ idiomaDoDocumento: 'en-CA' })
  })

  it('se não guardar, diz e continua no que estava', async () => {
    vi.spyOn(repositorios.ajustes, 'mudar').mockRejectedValueOnce(new Error('disco cheio'))
    const tela = await abrir(TelaResumo)
    await tocarEEsperar(tela, 'English (Canada)')
    expect(textoDe(tela)).toContain('Não foi possível trocar o idioma do resumo agora.')
    expect(estaMarcada(opcao(tela, 'Português (Brasil)'))).toBe(true)
  })
})

describe('as perguntas da família', () => {
  const guardadas = async () => (await repositorios.perguntas.listar()).map(({ texto }) => texto)

  it('acrescenta, edita e apaga, e o conteúdo acompanha', async () => {
    const tela = await abrir(TelaResumo)
    expect(textoDe(tela)).toContain('Nenhuma pergunta ainda.')
    expect(achar(tela, 'Pressable', 'Adicionar').props.disabled).toBe(true)
    for (const texto of ['Primeira?', 'Segunda?']) {
      await escrever(tela, texto)
      await tocarEEsperar(tela, 'Adicionar')
      expect(todos(tela, 'TextInput')[0]!.props.value).toBe('')
    }
    expect(await guardadas()).toEqual(['Primeira?', 'Segunda?'])
    // Uma vez na lista e outra no conteúdo.
    expect(textoDe(tela).split('Primeira?')).toHaveLength(3)

    await tocar(tela, 'Pressable', 'Editar pergunta: Primeira?')
    const [edicao] = todos(tela, 'Modal')
    expect(todos(edicao!, 'TextInput')[0]!.props.value).toBe('Primeira?')
    await escrever(edicao!, 'Primeira, melhorada?')
    await tocarEEsperar(edicao!, 'Salvar')
    expect(todos(tela, 'Modal')).toEqual([])
    expect(await guardadas()).toEqual(['Primeira, melhorada?', 'Segunda?'])

    await tocar(tela, 'Pressable', 'Apagar pergunta: Segunda?')
    await tocar(tela, 'Pressable', 'Cancelar')
    expect(await guardadas()).toHaveLength(2)
    await tocar(tela, 'Pressable', 'Apagar pergunta: Segunda?')
    await tocarEEsperar(todos(tela, 'Modal')[0]!, 'Apagar')
    expect(await guardadas()).toEqual(['Primeira, melhorada?'])
    expect(textoDe(tela)).toContain('Pergunta apagada.')
    expect(textoDe(tela)).not.toContain('Segunda?')
  })

  it('se não guardar, mantém o que foi escrito', async () => {
    vi.spyOn(repositorios.perguntas, 'criar').mockRejectedValueOnce(new Error('disco cheio'))
    const tela = await abrir(TelaResumo)
    await escrever(tela, 'E agora?')
    await tocarEEsperar(tela, 'Adicionar')
    expect(textoDe(tela)).toContain('Não foi possível salvar agora.')
    expect(todos(tela, 'TextInput')[0]!.props.value).toBe('E agora?')
    await tocarEEsperar(tela, 'Adicionar')
    expect(await guardadas()).toEqual(['E agora?'])
  })
})

describe('sair do aparelho', () => {
  const encher = async () => {
    for (let i = 0; i < 60; i++) await criar('2026-03-14', `${i}. ${NOTA}`)
  }

  it('só por ação do adulto, com a página da prévia e um nome sem o apelido', async () => {
    const compartilharTexto = vi.spyOn(Share, 'share')
    await criar('2026-03-14', NOTA)
    const tela = await abrir(TelaResumo)
    await tocarEEsperar(tela, 'English (Canada)')
    await tocarEEsperar(tela, 'Ampliar')
    for (const enviar of [compartilharPdf, setStringAsync, compartilharTexto])
      expect(enviar).not.toHaveBeenCalled()

    await tocarEEsperar(tela, 'Compartilhar PDF')
    const [pagina, nome] = compartilharPdf.mock.lastCall!
    expect(nome).toBe('appointment-summary-2026-03-14.pdf')
    expect(pagina).toMatchObject({ idioma: 'en-CA', titulo: 'Appointment summary', aviso: null })
  })

  it('avisa quando a página traz uma seleção, e o texto completo traz tudo', async () => {
    await encher()
    const tela = await abrir(TelaResumo)
    expect(textoDe(tela)).toContain('O resumo traz uma seleção.')
    expect(textoDe(tela)).toContain('A família tem o texto completo.')

    await tocar(tela, 'Pressable', 'Ver o texto completo')
    const [dialogo] = todos(tela, 'Modal')
    const compartilharTexto = vi.spyOn(Share, 'share')
    await tocarEEsperar(dialogo!, 'Copiar o texto')
    await tocarEEsperar(dialogo!, 'Compartilhar o texto')
    const [copiado, opcoes] = setStringAsync.mock.lastCall!
    expect(opcoes).toEqual({ android: { isSensitive: true }, ios: { localOnly: true } })
    expect(compartilharTexto).toHaveBeenCalledExactlyOnceWith({ message: copiado })
    for (let i = 0; i < 60; i++) {
      expect(copiado).toContain(` ${i}. ${NOTA}`)
      expect(textoDe(dialogo!)).toContain(` ${i}. ${NOTA}`)
    }
    expect(textoDe(dialogo!)).toContain('Texto copiado')
  })

  it('quando tudo cabe, diz isso', async () => {
    const tela = await abrir(TelaResumo)
    expect(textoDe(tela)).toContain('Tudo cabe em uma página.')
    expect(textoDe(tela)).not.toContain('seleção')
  })

  it('se falhar, diz e deixa tentar de novo', async () => {
    compartilharPdf.mockRejectedValueOnce(new Error('sem espaço'))
    const tela = await abrir(TelaResumo)
    await tocarEEsperar(tela, 'Compartilhar PDF')
    expect(textoDe(tela)).toContain('Não foi possível compartilhar o PDF agora.')
    await tocarEEsperar(tela, 'Compartilhar PDF')
    expect(textoDe(tela)).not.toContain('Não foi possível compartilhar o PDF agora.')

    setStringAsync.mockRejectedValueOnce(new Error('sem acesso'))
    await tocar(tela, 'Pressable', 'Ver o texto completo')
    await tocarEEsperar(tela, 'Copiar o texto')
    expect(textoDe(tela)).toContain('Não foi possível copiar ou compartilhar agora.')
    expect(textoDe(tela)).not.toContain('Texto copiado')
  })

  it('com uma releitura que falhou, não oferece uma página velha', async () => {
    const tela = await abrir(TelaResumo)
    vi.spyOn(repositorios.registros, 'listar').mockRejectedValueOnce(new Error('sem leitura'))
    await voltarAoResumo()
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(textoDe(tela)).not.toContain('Compartilhar PDF')
  })
})
