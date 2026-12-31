import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterAll, beforeEach, expect, it, vi } from 'vitest'

// O banco.ts de verdade sobre o SQLite do Node, que não tem SQLCipher: o mesmo que acontece se o app
// for compilado sem a cifra. O arquivo e o PRAGMA são reais, e o cofre é um mapa.
const aparelho = vi.hoisted(() => ({
  pasta: '',
  cofre: new Map<string, string>(),
  opcoes: [] as unknown[],
  comandos: [] as string[],
  /** O que o SQLite responde a `PRAGMA cipher_version`. Nulo é a resposta verdadeira do Node. */
  fingirVersao: null as string | null,
}))

vi.mock('expo-sqlite', () => ({
  get defaultDatabaseDirectory() {
    return aparelho.pasta
  },
  openDatabaseAsync: async (nome: string) => {
    const banco = new DatabaseSync(nome === ':memory:' ? nome : join(aparelho.pasta, nome))
    return {
      execAsync: async (sql: string) => {
        aparelho.comandos.push(sql)
        banco.exec(sql)
      },
      getFirstAsync: async (sql: string) =>
        sql === 'PRAGMA cipher_version' && aparelho.fingirVersao
          ? { cipher_version: aparelho.fingirVersao }
          : (banco.prepare(sql).get() ?? null),
      closeAsync: async () => banco.close(),
    }
  },
}))
vi.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'só neste aparelho',
  getItemAsync: async (nome: string) => aparelho.cofre.get(nome) ?? null,
  setItemAsync: async (nome: string, valor: string, opcoes: unknown) => {
    aparelho.cofre.set(nome, valor)
    aparelho.opcoes.push(opcoes)
  },
}))
vi.mock('expo-crypto', () => ({
  getRandomBytesAsync: async (quantos: number) => new Uint8Array(quantos).fill(0xa7),
}))
vi.mock('expo-file-system', async () => {
  const { openSync, readSync, closeSync } = await import('node:fs')
  const { fileURLToPath } = await import('node:url')
  return {
    FileMode: { ReadOnly: 'r' },
    Paths: {},
    Directory: URL,
    File: class {
      caminho: string
      constructor(pasta: string | URL, nome: string) {
        this.caminho = join(fileURLToPath(pasta), nome)
      }
      get exists() {
        return existsSync(this.caminho)
      }
      open(modo: string) {
        const arquivo = openSync(this.caminho, modo)
        return {
          readBytes: async (quantos: number) => {
            const bytes = new Uint8Array(quantos)
            return bytes.subarray(0, readSync(arquivo, bytes))
          },
          close: () => closeSync(arquivo),
        }
      }
    },
  }
})

const pastas: string[] = []

beforeEach(() => {
  vi.resetModules()
  aparelho.pasta = mkdtempSync(join(tmpdir(), 'focusfoxfun-'))
  pastas.push(aparelho.pasta)
  aparelho.cofre.clear()
  aparelho.opcoes = []
  aparelho.comandos = []
  aparelho.fingirVersao = null
})
afterAll(() => pastas.forEach((pasta) => rmSync(pasta, { recursive: true })))

const abrir = async () => (await import('./banco')).abrirBanco()

it('sem o SQLCipher, recusa antes de criar a chave ou o arquivo', async () => {
  expect(await abrir()).toEqual({ tipo: 'falha', falha: 'sem-cifra' })
  expect(aparelho.cofre.size).toBe(0)
  expect(existsSync(join(aparelho.pasta, 'focusfoxfun.db'))).toBe(false)
})

it('confere o arquivo, e não só a versão: um banco que sai legível é recusado', async () => {
  aparelho.fingirVersao = '4.17.0 community'
  expect(await abrir()).toEqual({ tipo: 'falha', falha: 'sem-cifra' })
  // Na próxima vez, o arquivo legível já está lá.
  expect(await abrir()).toEqual({ tipo: 'falha', falha: 'arquivo-legivel' })
})

it('a chave fica só neste aparelho e é o primeiro comando da conexão', async () => {
  aparelho.fingirVersao = '4.17.0 community'
  await abrir()
  expect(aparelho.cofre.get('focusfoxfun.chave-do-banco')).toBe('a7'.repeat(32))
  expect(aparelho.opcoes).toEqual([{ keychainAccessible: 'só neste aparelho' }])
  expect(aparelho.comandos[0]).toBe(`PRAGMA key = "x'${'a7'.repeat(32)}'"`)
})
