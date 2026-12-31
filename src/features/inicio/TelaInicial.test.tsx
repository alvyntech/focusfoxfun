import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { listarMicroaulas } from '@/conteudo'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios, type Repositorios } from '@/data/repositorios'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { mudarFoco } from '../../../tests/apoio/foco'
import { ComPerfil } from '../../../tests/apoio/perfil'
import { escolher } from '../../../tests/apoio/preferencias'
import { mudarSituacaoDoApp } from '../../../tests/apoio/react-native'
import { desmontarTudo, renderizar, textoDe } from '../../../tests/apoio/renderizar'
import { TelaInicial } from './TelaInicial'

const aparelho = vi.hoisted(() => ({ repositorios: undefined as unknown }))
const router = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('expo-router', async () => ({
  ...(await import('../../../tests/apoio/foco')),
  useRouter: () => router,
}))
vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))
vi.mock('@/features/banco/useRepositorios', () => ({
  useRepositorios: () => aparelho.repositorios,
}))

const [primeira, segunda] = listarMicroaulas('2_a_3', 'pt-BR') as [
  ReturnType<typeof listarMicroaulas>[0],
  ReturnType<typeof listarMicroaulas>[0],
]

let repositorios: Repositorios

/** Passa o tempo e deixa as leituras terminarem. */
const passar = (ms = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
    // Cada comando do banco leva uma volta de setImmediate, que não é de mentira.
    for (let volta = 0; volta < 20; volta++) await new Promise((seguir) => setImmediate(seguir))
  })

async function abrir() {
  const tela = await renderizar(
    <PreferenciasProvider>
      <ComPerfil>
        <TelaInicial />
      </ComPerfil>
    </PreferenciasProvider>,
  )
  await passar()
  return tela
}

beforeEach(async () => {
  vi.clearAllMocks()
  escolher()
  mudarFoco(true)
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
  vi.setSystemTime(new Date(2026, 2, 10, 23, 59, 0))
  const conexao = conexaoDeTeste()
  await migrar(conexao)
  repositorios = criarRepositorios(conexao, { novoId: () => 'id', agora: () => new Date() })
  aparelho.repositorios = repositorios
})

afterEach(async () => {
  await desmontarTudo()
  vi.useRealTimers()
})

describe('a ideia de hoje', () => {
  it('aparece no início, e outra fica no lugar dela', async () => {
    const tela = await abrir()
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
    for (const { id, ideia } of [primeira, segunda]) {
      await act(async () => mudarFoco(false))
      await repositorios.microaulas.tentarHoje(id)
      await act(async () => mudarFoco(true))
      await passar()
      expect(textoDe(tela)).toContain(ideia)
    }
    expect(textoDe(tela)).not.toContain(primeira.ideia)
  })

  it('some à meia-noite com o app aberto, e não volta', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    await passar(59_000)
    expect(textoDe(tela)).toContain(primeira.ideia)
    await passar(1_000)
    expect(textoDe(tela)).not.toContain('Ideia de hoje')

    // A escolhida no dia novo some na meia-noite seguinte: o relógio continua armado.
    await repositorios.microaulas.tentarHoje(segunda.id)
    await act(async () => mudarSituacaoDoApp('active'))
    await passar()
    expect(textoDe(tela)).toContain(segunda.ideia)
    await passar(24 * 60 * 60 * 1000)
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
  })

  it('some ao voltar do segundo plano em outro dia, mesmo com o relógio parado', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    await act(async () => mudarSituacaoDoApp('background'))
    // Muda a hora sem disparar nenhum relógio, como em um aparelho que dormiu.
    vi.setSystemTime(new Date(2026, 2, 11, 7))
    expect(textoDe(tela)).toContain(primeira.ideia)
    await act(async () => mudarSituacaoDoApp('active'))
    await passar()
    expect(textoDe(tela)).not.toContain('Ideia de hoje')
  })

  it('some à meia-noite mesmo que o banco falhe na hora', async () => {
    await repositorios.microaulas.tentarHoje(primeira.id)
    const tela = await abrir()
    vi.spyOn(repositorios.microaulas, 'ideiaDeHoje').mockRejectedValue(new Error('disco'))
    await passar(60_000)
    expect(textoDe(tela)).toContain('Nada foi apagado.')
    expect(textoDe(tela)).not.toContain(primeira.ideia)
  })
})
