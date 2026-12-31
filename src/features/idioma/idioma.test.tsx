import { act } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'

import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { IDIOMAS } from '@/locales'
import { mudarIdiomasDoAparelho } from '../../../tests/apoio/expo-localization'
import { disco, escolher } from '../../../tests/apoio/preferencias'
import { Platform } from '../../../tests/apoio/react-native'
import {
  achar,
  estaMarcada,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../../tests/apoio/renderizar'
import { CartaoDoIdioma } from './CartaoDoIdioma'
import { useBrincadeiras, useMicroaulas } from './useConteudo'

vi.mock('@/data/preferencias/arquivo', () => import('../../../tests/apoio/preferencias'))

beforeEach(() => {
  escolher({ idioma: null })
  mudarIdiomasDoAparelho('pt-BR')
  Platform.OS = 'android'
})

const [PT, EN] = [IDIOMAS['pt-BR'].ajustes.idioma, IDIOMAS['en-CA'].ajustes.idioma]

function Conteudo() {
  const [brincadeira] = useBrincadeiras('2_a_3')
  const [microaula] = useMicroaulas('abaixo_de_2')
  return <>{`${brincadeira!.titulo} | ${microaula!.titulo}`}</>
}
const abrir = (tela = <CartaoDoIdioma />) =>
  renderizar(<PreferenciasProvider>{tela}</PreferenciasProvider>)
const marcada = (tela: Awaited<ReturnType<typeof abrir>>) =>
  todos(tela, 'Pressable').filter(estaMarcada).map(textoDe)

it('no primeiro uso, segue o aparelho e não guarda nada', async () => {
  const tela = await abrir()
  expect(textoDe(tela)).toContain(PT.pergunta)
  expect(marcada(tela)).toEqual(['Português (Brasil)'])

  await act(async () => mudarIdiomasDoAparelho('es-MX', 'en-US'))
  expect(textoDe(tela)).toContain(EN.pergunta)
  expect(disco.guardadas.idioma).toBeNull()
})

it('sem um idioma que o app tenha, abre em inglês', async () => {
  mudarIdiomasDoAparelho('fr-CA')
  expect(textoDe(await abrir())).toContain(EN.pergunta)
})

it('a escolha vale na hora, fica guardada e não muda com o aparelho', async () => {
  const tela = await abrir()
  await tocar(tela, 'Pressable', 'English (Canada)')
  expect(textoDe(tela)).toContain(EN.pergunta)
  expect(marcada(tela)).toEqual(['English (Canada)'])
  expect(disco.guardadas.idioma).toBe('en-CA')

  await act(async () => mudarIdiomasDoAparelho('pt-PT'))
  expect(textoDe(tela)).toContain(EN.pergunta)
  expect(textoDe(await abrir())).toContain(EN.pergunta)
})

it('o francês não aparece como opção', async () => {
  const opcoes = todos(await abrir(), 'Pressable').map(textoDe)
  expect(opcoes).toEqual(['Português (Brasil)', 'English (Canada)'])
})

it('avisa, já no idioma novo, se não deu para guardar', async () => {
  const tela = await abrir()
  disco.cheio = true
  await tocar(tela, 'Pressable', 'English (Canada)')
  expect(achar(tela, 'Text', IDIOMAS['en-CA'].ajustes.naoGuardou)).toBeTruthy()
})

it('as brincadeiras e as microaulas mudam com o idioma', async () => {
  const tela = await abrir(
    <>
      <CartaoDoIdioma />
      <Conteudo />
    </>,
  )
  const emPortugues = textoDe(tela).split(PT.oQueNaoMuda)[1]
  await tocar(tela, 'Pressable', 'English (Canada)')
  const emIngles = textoDe(tela).split(EN.oQueNaoMuda)[1]
  expect(emIngles).toMatch(/.+ \| .+/)
  expect(emIngles).not.toBe(emPortugues)
})
