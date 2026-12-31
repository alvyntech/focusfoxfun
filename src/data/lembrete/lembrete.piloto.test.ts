import { beforeEach, expect, it, vi } from 'vitest'

import { TEXTOS_DO_PILOTO } from '@/locales/piloto/index.piloto'
import { avisos, recomecarAvisos, tocarNoAviso } from '../../../tests/apoio/expo-notifications'
import { escutarToques, estaLigado, ligar, pedirPermissao, trocarTexto } from './avisos.piloto'
import { cancelarLembrete } from './cancelar.piloto'

vi.mock('./expo-notifications.piloto', () => import('../../../tests/apoio/expo-notifications'))

const pt = TEXTOS_DO_PILOTO['pt-BR'].lembrete
const en = TEXTOS_DO_PILOTO['en-CA'].lembrete
const HOJE = '2027-01-10'
const marcados = () => [...avisos.marcados.values()]

beforeEach(async () => {
  recomecarAvisos()
  await pedirPermissao(pt)
})

it('cada aviso mostra só a pergunta, sem som nem dado nenhum', async () => {
  await ligar(HOJE, pt)
  expect(marcados().map(({ content }) => content)).toEqual(
    Array(4).fill({ body: 'FocusFoxFun: como foi a semana?', sound: false, vibrate: [] }),
  )
  expect(marcados()[0]!.trigger.date).toEqual(new Date(2027, 0, 16, 19))
  const canal = avisos.canais.get(marcados()[0]!.trigger.channelId)
  expect(canal).toMatchObject({ name: pt.canal, sound: null, enableVibrate: false })
})

it('se um aviso falhar, nenhum fica', async () => {
  avisos.cabem = 2
  await expect(ligar(HOJE, pt)).rejects.toThrow()
  expect(await estaLigado()).toBe(false)
  expect(marcados()).toEqual([])
})

it('trocar o idioma muda o texto e mantém os dias', async () => {
  await ligar(HOJE, pt)
  const dias = marcados().map(({ trigger }) => trigger.date)
  await trocarTexto(en)
  expect(marcados().map(({ content }) => content.body)).toEqual(
    Array(4).fill('FocusFoxFun: how was your week?'),
  )
  expect(marcados().map(({ trigger }) => trigger.date)).toEqual(dias)
})

it('trocar o idioma com o lembrete desligado não marca nada', async () => {
  await trocarTexto(en)
  expect(marcados()).toEqual([])
})

it('sem a permissão, conta como desligado', async () => {
  await ligar(HOJE, pt)
  expect(await estaLigado()).toBe(true)
  avisos.permissao = 'nao'
  expect(await estaLigado()).toBe(false)
})

it('um toque conta uma vez, com o app aberto ou fechado', () => {
  const tocados: string[] = []
  tocarNoAviso('2027-01-16')
  const parar = escutarToques((fim) => tocados.push(fim))
  tocarNoAviso('2027-01-23')
  parar()
  escutarToques((fim) => tocados.push(fim))
  expect(tocados).toEqual(['2027-01-16', '2027-01-23'])
})

it('Apagar tudo cancela os avisos, tira o que está na tela e esquece o toque', async () => {
  await ligar(HOJE, pt)
  tocarNoAviso('2027-01-16')
  avisos.naTela = 1
  await cancelarLembrete()
  expect(marcados()).toEqual([])
  expect(avisos).toMatchObject({ naTela: 0, ultimoToque: null })
})

it('as duas versões do cancelamento têm as mesmas peças', async () => {
  expect(Object.keys(await import('./cancelar'))).toEqual(
    Object.keys(await import('./cancelar.piloto')),
  )
})
