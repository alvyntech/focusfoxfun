import { expect, it } from 'vitest'

import { ARTES } from '@/domain/conteudo'
import { renderizar, todos } from '../../../tests/apoio/renderizar'
import { Cenario } from './Cenario'
import { Ceu } from './Ceu'
import { Figura, FIGURAS } from './Figura'
import { Livro } from './Livro'

it('há uma figura para cada `arte` do conteúdo', () => {
  expect(FIGURAS).toEqual(expect.arrayContaining([...ARTES]))
})

// Um degradê que falta não dá erro: a parte some no aparelho.
it.each([
  ...FIGURAS.map((nome) => [nome, <Figura key={nome} nome={nome} />] as const),
  ['Cenario', <Cenario key="cenario" />] as const,
  ['Ceu', <Ceu key="ceu">{null}</Ceu>] as const,
  ['Livro', <Livro key="livro" />] as const,
])('%s declara os degradês que usa, e só eles', async (_nome, desenho) => {
  const tela = await renderizar(desenho)
  const declarados = todos(tela, 'LinearGradient').map(({ props }) => props.id)
  const usados = tela
    .queryAll(({ props }) => typeof props.fill === 'string' && props.fill.startsWith('url('))
    .map(({ props }) => (props.fill as string).slice(5, -1))
  expect(new Set(declarados)).toEqual(new Set(usados))
})
