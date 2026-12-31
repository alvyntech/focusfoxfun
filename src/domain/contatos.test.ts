import { describe, expect, it } from 'vitest'

import { REGIOES } from './ajustes'
import { CONTATOS } from './contatos'
import { conferirData } from './data'

const doOntario = CONTATOS.ontario

it('toda região tem uma lista, e “Outro lugar” não traz o número de lugar nenhum', () => {
  expect(Object.keys(CONTATOS).sort()).toEqual([...REGIOES].sort())
  expect(CONTATOS.outro_lugar).toEqual([])
})

// Escritos de novo aqui, como estavam nas páginas oficiais em 31/12/2026. Um dedo errado aparece.
it('os telefones são os que foram conferidos, com a emergência primeiro', () => {
  expect(doOntario.map(({ nome, telefone }) => [nome, telefone?.escrito])).toEqual([
    ['emergencia', '911'],
    ['saudeSemUrgencia', '811'],
    ['desenvolvimento', undefined],
    ['crise', '9-8-8'],
    ['saudeMental', '1-866-531-2600'],
  ])
})

describe.each(doOntario)('$nome', ({ telefone, fonte }) => {
  it('disca o mesmo número que mostra', () => {
    if (!telefone) return
    expect(telefone.discar).toMatch(/^\+?\d+$/)
    expect(telefone.discar.replace('+', '')).toBe(telefone.escrito.replaceAll('-', ''))
  })

  it('traz uma página oficial e o dia em que foi conferida', () => {
    const { protocol, hostname } = new URL(fonte.url)
    expect(protocol).toBe('https:')
    expect(['www.ontario.ca', '988.ca']).toContain(hostname)
    expect(fonte.nome).not.toBe('')
    expect(() => conferirData(fonte.conferidaEm)).not.toThrow()
  })
})
