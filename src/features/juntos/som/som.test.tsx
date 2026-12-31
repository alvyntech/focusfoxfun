import { act } from 'react'
import type { TestInstance } from 'test-renderer'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { listarBrincadeiras } from '@/conteudo'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { audio, silenciar } from '../../../../tests/apoio/expo-audio'
import { escolher } from '../../../../tests/apoio/preferencias'
import { mudarSituacaoDoApp } from '../../../../tests/apoio/react-native'
import { desmontarTudo, renderizar, textoDe, todos } from '../../../../tests/apoio/renderizar'
import { Brincar } from '../brincadeiras/Brincar'
import { SomLigado } from './SomLigado'

vi.mock('@/data/preferencias/arquivo', () => import('../../../../tests/apoio/preferencias'))

beforeEach(() => {
  escolher()
  silenciar()
})
afterEach(desmontarTudo)

const CATALOGO = listarBrincadeiras('2_a_3', 'pt-BR')
const abrir = (id: string, ligado = true) =>
  renderizar(
    <PreferenciasProvider>
      <SomLigado value={ligado}>
        <Brincar brincadeira={CATALOGO.find((item) => item.id === id)!} />
      </SomLigado>
    </PreferenciasProvider>,
  )
async function tocar(tela: TestInstance, vezes = 1) {
  for (let vez = 0; vez < vezes; vez++) {
    await act(async () => (todos(tela, 'Pressable')[0]!.props.onPress as () => void)())
  }
}

it('no tambor, cada batida soa, e nenhuma corta a anterior', async () => {
  const tela = await abrir('nosso-tambor')
  expect(audio.ouvido).toEqual([])
  await tocar(tela, 4)
  expect(audio.ouvido).toEqual([
    ...['tambor_uma_mao', 'tambor_outra_mao', 'tambor_uma_mao', 'tambor_outra_mao'],
  ])
})

it('na nota, a pausa é silêncio de verdade: corta o som', async () => {
  await tocar(await abrir('um-som-uma-pausa'), 3)
  expect(audio.ouvido).toEqual(['nota', 'corte', 'nota'])
})

it('nas outras brincadeiras não há som nenhum', async () => {
  for (const { id } of CATALOGO) {
    if (['nosso-tambor', 'um-som-uma-pausa'].includes(id)) continue
    await tocar(await abrir(id), 5)
  }
  expect(audio).toMatchObject({ ouvido: [], modo: null, tocadores: 0 })
})

it('respeita o silencioso, não para a música de outro app e não toca em segundo plano', async () => {
  await abrir('nosso-tambor')
  expect(audio.modo).toEqual({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    allowsRecording: false,
    shouldPlayInBackground: false,
    shouldRouteThroughEarpiece: false,
  })
})

it('se o aparelho não se preparar, fica mudo em vez de furar o silencioso', async () => {
  audio.naoPrepara = true
  const tela = await abrir('nosso-tambor')
  const antes = textoDe(tela)
  await tocar(tela)
  expect(audio.ouvido).toEqual([])
  expect(textoDe(tela)).not.toBe(antes)
})

it('ao sair do app o som para, e não volta sozinho', async () => {
  const tela = await abrir('um-som-uma-pausa')
  await tocar(tela)
  await act(async () => mudarSituacaoDoApp('background'))
  await act(async () => mudarSituacaoDoApp('active'))
  expect(audio.ouvido).toEqual(['nota', 'corte'])
})

it('ao sair da brincadeira, não sobra tocador nem escuta', async () => {
  await tocar(await abrir('nosso-tambor'), 2)
  expect(audio.tocadores).toBe(2)
  await desmontarTudo()
  expect(audio.tocadores).toBe(0)
  mudarSituacaoDoApp('background')
  expect(audio.ouvido).not.toContain('corte')
})

it('com e sem som, vê-se e lê-se a mesma coisa', async () => {
  for (const id of ['nosso-tambor', 'um-som-uma-pausa']) {
    const [com, sem] = [await abrir(id, true), await abrir(id, false)]
    for (let vez = 0; vez < 4; vez++) {
      await tocar(com)
      await tocar(sem)
      expect(textoDe(com)).toBe(textoDe(sem))
    }
  }
})
