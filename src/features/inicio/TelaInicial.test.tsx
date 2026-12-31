import { beforeEach, expect, it } from 'vitest'

import { sistema } from '../../../tests/apoio/react-native'
import { estiloDe, renderizar, textoDe, todos } from '../../../tests/apoio/renderizar'
import { CORES } from '@/design-system/tokens'
import { TelaInicial } from './TelaInicial'

beforeEach(() => {
  sistema.modo = 'light'
})

it('o leitor de tela encontra o nome do app como título', async () => {
  const tela = await renderizar(<TelaInicial />)
  const titulos = todos(tela, 'Text').filter((no) => no.props.accessibilityRole === 'header')
  expect(titulos.map(textoDe)).toEqual(['Pipali'])
})

it('acompanha o tema do aparelho', async () => {
  const fundo = async () => {
    const [tela] = todos(await renderizar(<TelaInicial />), 'SafeAreaView')
    return estiloDe(tela!).backgroundColor
  }
  expect(await fundo()).toBe(CORES.claro.fundo)
  sistema.modo = 'dark'
  expect(await fundo()).toBe(CORES.escuro.fundo)
})
