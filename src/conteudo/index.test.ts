import { expect, it } from 'vitest'
import { listarBrincadeiras, listarMicroaulas } from '.'

it.each(['pt-BR', 'en-CA'] as const)('lista o catálogo de %s por faixa', (idioma) => {
  expect(listarBrincadeiras('abaixo_de_2', idioma)).toEqual([])
  expect(listarBrincadeiras('2_a_3', idioma).length).toBeGreaterThan(0)
  expect(listarBrincadeiras('4_a_5', idioma).length).toBeGreaterThan(0)
  expect(listarMicroaulas('abaixo_de_2', idioma).length).toBeGreaterThan(0)
})

it('os dois idiomas trazem os mesmos itens, com o texto de cada um', () => {
  const [pt] = listarBrincadeiras('2_a_3', 'pt-BR')
  const [en] = listarBrincadeiras('2_a_3', 'en-CA')
  expect(pt?.id).toBe(en?.id)
  expect(pt?.titulo).not.toBe(en?.titulo)
})
