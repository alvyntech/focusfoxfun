import { beforeEach, expect, it, vi } from 'vitest'

import { PREFERENCIAS_PADRAO } from '@/domain/preferencias'
import { guardarPreferencias, lerPreferencias } from './arquivo'

const disco = vi.hoisted(() => ({ conteudo: null as string | null, cheio: false }))

vi.mock('expo-sqlite', () => ({ defaultDatabaseDirectory: '/SQLite' }))
vi.mock('expo-file-system', () => ({
  File: class {
    get exists() {
      return disco.conteudo !== null
    }
    create() {
      disco.conteudo = ''
    }
    textSync() {
      if (disco.conteudo === null) throw new Error('não existe')
      return disco.conteudo
    }
    writeSync(texto: string) {
      if (disco.cheio) throw new Error('disco cheio')
      disco.conteudo = texto
    }
  },
}))

beforeEach(() => Object.assign(disco, { conteudo: null, cheio: false }))

it('guarda e lê de volta', () => {
  const escolhidas = { ...PREFERENCIAS_PADRAO, idioma: 'en-CA', textoMaior: true } as const
  expect(guardarPreferencias(escolhidas)).toBe(true)
  expect(lerPreferencias()).toEqual(escolhidas)
})

it('sem arquivo ou com ele cortado, fica no padrão', () => {
  expect(lerPreferencias()).toEqual(PREFERENCIAS_PADRAO)
  disco.conteudo = '{"tema":"esc'
  expect(lerPreferencias()).toEqual(PREFERENCIAS_PADRAO)
})

it('avisa quando não deu para guardar', () => {
  disco.cheio = true
  expect(guardarPreferencias(PREFERENCIAS_PADRAO)).toBe(false)
})
