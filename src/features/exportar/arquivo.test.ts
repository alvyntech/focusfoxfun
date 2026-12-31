import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { temporarios } from '../../../tests/apoio/expo-file-system'
import { folha } from '../../../tests/apoio/expo-sharing'
import { Platform } from '../../../tests/apoio/react-native'
import { apagarExportados, compartilharExportacao } from './arquivo'

const ENDERECO = 'file:///cache/exportacao/a.json'
const abrir = vi.fn<typeof folha.abrir>()

beforeEach(() => {
  vi.useFakeTimers()
  temporarios.clear()
  abrir.mockReset().mockResolvedValue(undefined)
  folha.abrir = abrir
})
afterEach(() => {
  Platform.OS = 'ios'
  vi.useRealTimers()
})

it('no iPhone, o arquivo existe enquanto a folha está aberta e some quando ela fecha', async () => {
  abrir.mockImplementation(async (uri) => {
    expect(uri).toBe(ENDERECO)
    expect(temporarios.get(uri)).toBe('{}')
  })
  await compartilharExportacao('{}', 'a.json')
  expect(abrir).toHaveBeenCalledExactlyOnceWith(ENDERECO, {
    mimeType: 'application/json',
    UTI: 'public.json',
  })
  expect(temporarios.size).toBe(0)
})

it('no Android, espera o outro app ler e some em um minuto', async () => {
  Platform.OS = 'android'
  await compartilharExportacao('{}', 'a.json')
  expect([...temporarios.keys()]).toEqual([ENDERECO])
  vi.advanceTimersByTime(60_000)
  expect(temporarios.size).toBe(0)
})

it('no Android, o prazo da anterior não apaga a nova', async () => {
  Platform.OS = 'android'
  await compartilharExportacao('{}', 'a.json')
  vi.advanceTimersByTime(50_000)
  await compartilharExportacao('{}', 'b.json')
  expect([...temporarios.keys()]).toEqual(['file:///cache/exportacao/b.json'])
  vi.advanceTimersByTime(20_000)
  expect(temporarios.size).toBe(1)
  vi.advanceTimersByTime(40_000)
  expect(temporarios.size).toBe(0)
})

it('se a folha não abrir, o erro chega a quem chamou e o arquivo não fica', async () => {
  Platform.OS = 'android'
  abrir.mockRejectedValue(new Error('sem app'))
  await expect(compartilharExportacao('{}', 'a.json')).rejects.toThrow('sem app')
  expect(temporarios.size).toBe(0)
})

it('apagar tira só o que a exportação criou', () => {
  temporarios.set(ENDERECO, '{}').set('file:///cache/outra/a.pdf', '')
  apagarExportados()
  expect([...temporarios.keys()]).toEqual(['file:///cache/outra/a.pdf'])
})
