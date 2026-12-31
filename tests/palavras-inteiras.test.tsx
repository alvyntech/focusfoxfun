import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { listarBrincadeiras, listarMicroaulas } from '@/conteudo'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { FAIXAS_ETARIAS } from '@/domain/faixa-etaria'
import { temJuntos } from '@/domain/perfil'
import { TEMAS_DO_DIARIO } from '@/domain/registro'
import { TelaDiario } from '@/features/diario/TelaDiario'
import { TelaNovoRegistro } from '@/features/diario/TelaNovoRegistro'
import { TelaInicial } from '@/features/inicio/TelaInicial'
import { BrincadeiraDaVez } from '@/features/juntos/BrincadeiraDaVez'
import { TelaJuntos } from '@/features/juntos/TelaJuntos'
import { TelaMicroaulas } from '@/features/microaulas/TelaMicroaulas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { TelaResumo } from '@/features/resumo/TelaResumo'
import { larguraDe, medir } from './apoio/medir'
import { ComPerfil } from './apoio/perfil'
import { escolher } from './apoio/preferencias'
import { sistema } from './apoio/react-native'
import {
  desmontarTudo,
  estaMarcada,
  esperarOBanco,
  renderizar,
  textoDe,
  todos,
} from './apoio/renderizar'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown, tema: '' }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  useRouter: () => ({}),
  useLocalSearchParams: () => ({ tema: aparelho.tema }),
}))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

beforeEach(async () => {
  escolher()
  Object.assign(sistema, { largura: 320, fontScale: 2 })
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  aparelho.repositorios = criarRepositorios(conexao, {
    novoId: () => 'id',
    agora: () => new Date(2026, 2, 10, 12),
  })
})
afterEach(async () => {
  Object.assign(sistema, { largura: 360, fontScale: 1 })
  await desmontarTudo()
})

it.each([
  ['Início', TelaInicial, listarMicroaulas, FAIXAS_ETARIAS],
  ['Microaulas', TelaMicroaulas, listarMicroaulas, FAIXAS_ETARIAS],
  ['Juntos', TelaJuntos, listarBrincadeiras, FAIXAS_ETARIAS.filter(temJuntos)],
])(
  'com a letra em 2x e 320 px de largura, os títulos não se partem em %s',
  async (_, Tela, listar, faixas) => {
    for (const faixa of faixas) {
      const tela = await renderizar(
        <PreferenciasProvider>
          <ComPerfil perfil={{ apelido: null, faixa }}>
            <Tela />
          </ComPerfil>
        </PreferenciasProvider>,
      )
      await esperarOBanco()
      const titulos = listar(faixa, 'pt-BR')
        .map(({ titulo }) => titulo)
        .filter((titulo) => textoDe(tela).includes(titulo))
      expect(titulos.length).toBeGreaterThan(0)
      const caixa = medir(todos(tela, 'SafeAreaView')[0]!, {
        ...{ largura: 320, altura: 568, fontScale: 2 },
      })
      for (const titulo of titulos) {
        // Em Juntos, o mesmo título aparece no trio e no catálogo.
        for (const no of todos(tela, 'Text').filter((texto) => textoDe(texto) === titulo)) {
          const { esquerda, direita } = caixa(no)
          for (const palavra of titulo.split(' '))
            expect(larguraDe(palavra, no, 2), palavra).toBeLessThanOrEqual(direita - esquerda + 0.1)
        }
      }
      await desmontarTudo()
    }
  },
)

it.each([320, 360, 390])(
  'na sessão, em %s px de largura, nenhuma palavra se parte com a letra de 1x a 2x',
  async (largura) => {
    for (const textoMaior of [false, true])
      for (const fontScale of [1, 1.15, 1.3, 1.45, 2]) {
        escolher({ textoMaior })
        Object.assign(sistema, { largura, fontScale })
        const ids = listarBrincadeiras('2_a_3', 'pt-BR').map(({ id }) => id)
        // Na terceira brincadeira, o botão principal diz “Terminamos”.
        for (const [id, daVez] of [...ids.map((id) => [id, 0] as const), [ids[0]!, 2] as const]) {
          const etapas = [0, 1, 2].map((posicao) => ({
            brincadeira: posicao === daVez ? id : 'outra',
            situacao: 'a_fazer' as const,
          }))
          const tela = await renderizar(
            <PreferenciasProvider>
              <ComPerfil>
                <BrincadeiraDaVez
                  sessao={{ dia: '2026-03-10', etapas, daVez }}
                  aoMarcar={async () => {}}
                  aoEncerrar={async () => {}}
                />
              </ComPerfil>
            </PreferenciasProvider>,
          )
          const caixa = medir(todos(tela, 'SafeAreaView')[0]!, { largura, altura: 640, fontScale })
          for (const no of todos(tela, 'Text')) {
            const { esquerda, direita } = caixa(no)
            for (const palavra of textoDe(no).split(/[ \u200b]/))
              expect(
                larguraDe(palavra, no, fontScale),
                `${palavra}, letra ${fontScale}`,
              ).toBeLessThanOrEqual(direita - esquerda + 0.1)
          }
          await desmontarTudo()
        }
      }
  },
)

it.each([320, 360, 390])(
  'no Diário e no Resumo, em %s px de largura, nenhuma palavra se parte com a letra de 1x a 2x',
  async (largura) => {
    await (aparelho.repositorios as Repositorios).registros.criar({
      ...{ tema: 'alimentacao', dia: '2026-03-10', hora: '11:00' },
      ...{ detalhes: { refeicao: 'almoco' }, observacao: null },
    })
    await (aparelho.repositorios as Repositorios).perguntas.criar('Quem pode nos orientar agora?')
    const telas = [
      ['', TelaDiario] as const,
      ['', TelaResumo] as const,
      ...TEMAS_DO_DIARIO.map((tema) => [tema, TelaNovoRegistro] as const),
    ]
    for (const textoMaior of [false, true])
      for (const fontScale of [1, 1.15, 1.3, 1.45, 2])
        for (const [tema, Tela] of telas) {
          escolher({ textoMaior })
          Object.assign(sistema, { largura, fontScale })
          aparelho.tema = tema
          const tela = await renderizar(
            <PreferenciasProvider>
              <ComPerfil>
                <Tela />
              </ComPerfil>
            </PreferenciasProvider>,
          )
          await esperarOBanco()
          // A ficha marcada ganha um sinal ao lado da palavra.
          for (const ficha of todos(tela, 'Pressable'))
            if (estaMarcada(ficha) === false && tema)
              await act(async () => (ficha.props.onPress as () => void)())
          const caixa = medir(todos(tela, 'SafeAreaView')[0]!, {
            largura,
            altura: 640,
            fontScale,
          })
          for (const no of todos(tela, 'Text')) {
            const { esquerda, direita } = caixa(no)
            for (const palavra of textoDe(no).split(/[ \u200b]/))
              expect(
                larguraDe(palavra, no, fontScale),
                `${palavra}, letra ${fontScale}, texto maior ${textoMaior}, ${tema || Tela.name}`,
              ).toBeLessThanOrEqual(direita - esquerda + 0.1)
          }
          await desmontarTudo()
        }
  },
)
