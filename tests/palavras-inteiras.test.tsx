import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { listarMicroaulas } from '@/conteudo'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios } from '@/data/repositorios'
import { FAIXAS_ETARIAS } from '@/domain/faixa-etaria'
import { TelaInicial } from '@/features/inicio/TelaInicial'
import { TelaMicroaulas } from '@/features/microaulas/TelaMicroaulas'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { larguraDe, medir } from './apoio/medir'
import { ComPerfil } from './apoio/perfil'
import { escolher } from './apoio/preferencias'
import { sistema } from './apoio/react-native'
import { achar, desmontarTudo, renderizar, textoDe, todos } from './apoio/renderizar'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  useRouter: () => ({}),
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
  ['Início', TelaInicial],
  ['Microaulas', TelaMicroaulas],
])(
  'com a letra em 2x e 320 px de largura, os títulos das microaulas não se partem em %s',
  async (_, Tela) => {
    for (const faixa of FAIXAS_ETARIAS) {
      const tela = await renderizar(
        <PreferenciasProvider>
          <ComPerfil perfil={{ apelido: null, faixa }}>
            <Tela />
          </ComPerfil>
        </PreferenciasProvider>,
      )
      await act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
      const titulos = listarMicroaulas(faixa, 'pt-BR')
        .map(({ titulo }) => titulo)
        .filter((titulo) => textoDe(tela).includes(titulo))
      expect(titulos.length).toBeGreaterThan(0)
      const caixa = medir(todos(tela, 'SafeAreaView')[0]!, {
        ...{ largura: 320, altura: 568, fontScale: 2 },
      })
      for (const titulo of titulos) {
        const no = achar(tela, 'Text', titulo)
        const { esquerda, direita } = caixa(no)
        for (const palavra of titulo.split(' '))
          expect(larguraDe(palavra, no, 2), palavra).toBeLessThanOrEqual(direita - esquerda + 0.1)
      }
      await desmontarTudo()
    }
  },
)
