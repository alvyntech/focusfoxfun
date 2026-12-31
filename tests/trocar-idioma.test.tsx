import { act, createElement, useEffect, useState, type ReactNode } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'

import type { Conexao } from '@/data/banco/conexao'
import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { criarRepositorios } from '@/data/repositorios'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useTextos } from '@/features/idioma/useTextos'
import Layout from '../app/_layout'
import { mudarIdiomasDoAparelho } from './apoio/expo-localization'
import { disco, escolher } from './apoio/preferencias'
import { renderizar, textoDe, tocar } from './apoio/renderizar'

// O app sobre um SQLite de verdade. A abertura cifrada e a navegação são de mentira.
const aparelho = vi.hoisted(() => ({
  banco: undefined as unknown,
  Telas: (): ReactNode => null,
}))
vi.mock('expo-crypto', () => ({ randomUUID: () => 'id' }))
vi.mock('@/data/preferencias/arquivo', () => import('./apoio/preferencias'))
vi.mock('@/data/banco/banco', () => ({
  abrirBanco: async () => ({ tipo: 'aberto', banco: aparelho.banco }),
}))
vi.mock('expo-status-bar', () => ({ StatusBar: () => null }))
vi.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => undefined }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  DefaultTheme: { colors: {} },
  Stack: () => createElement(aparelho.Telas),
  ThemeProvider: ({ children }: { children: ReactNode }) => children,
  useRouter: () => ({ canGoBack: () => false, replace: () => {} }),
}))

const { TelaAjustes } = await import('@/features/ajustes/TelaAjustes')

const NOTA = 'Fez uma ponte com dois livros no lanche.'
const PERGUNTA = 'Quem pode orientar a família enquanto esperamos?'
const montou = vi.fn()

/** Uma tela qualquer aberta por baixo, com o que a família escreveu e a região. */
function OutraTela() {
  const { registros, perguntas, ajustes } = useRepositorios()
  const { navegacao } = useTextos()
  const [doBanco, setDoBanco] = useState('')
  useEffect(() => {
    montou()
    void Promise.all([registros.listar(), perguntas.listar(), ajustes.ler()]).then(
      ([[registro], [pergunta], { regiao }]) =>
        setDoBanco(`${registro!.observacao} ${pergunta!.texto} região=${regiao}`),
    )
  }, [registros, perguntas, ajustes])
  return createElement('Text', null, `aba=${navegacao.abas.diario} ${doBanco}`)
}

const Telas = () => (
  <>
    <OutraTela />
    <TelaAjustes />
  </>
)

let conexao: Conexao

/** Todas as linhas de todas as tabelas, também das que ainda vierem. */
async function retrato() {
  const tabelas = await conexao.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    [],
  )
  return Promise.all(
    tabelas.map(async ({ name }) => [
      name,
      await conexao.getAllAsync(`SELECT rowid, * FROM ${name}`, []),
    ]),
  )
}

beforeEach(async () => {
  conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimo = 0
  const { perfil, ajustes, registros, perguntas } = criarRepositorios(conexao, {
    novoId: () => `id-${++ultimo}`,
    agora: () => new Date('2026-03-10T15:00:00.000Z'),
  })
  await perfil.guardar({ apelido: 'Lia', faixa: '2_a_3' })
  await ajustes.mudar({ regiao: 'outro_lugar', idiomaDoDocumento: 'pt-BR' })
  await registros.criar({
    ...{ tema: 'momento_bom', dia: '2026-03-10', hora: '10:15' },
    ...{ detalhes: { contexto: 'brincadeira' }, observacao: NOTA },
  })
  await perguntas.criar(PERGUNTA)

  aparelho.banco = conexao
  aparelho.Telas = Telas
  montou.mockClear()
  escolher({ idioma: null })
  mudarIdiomasDoAparelho('pt-BR')
})

it('troca na hora, sem reabrir as telas, sem mudar a região nem o que a família escreveu', async () => {
  const app = await renderizar(<Layout />)
  await vi.waitFor(async () => {
    await act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
    expect(textoDe(app)).toContain(NOTA)
  })
  expect(textoDe(app)).toContain('aba=Diário')
  expect(textoDe(app)).toContain('Idioma do app')
  const antes = await retrato()

  await tocar(app, 'Pressable', 'English (Canada)')

  expect(textoDe(app)).toContain('aba=Journal')
  expect(textoDe(app)).toContain('App language')
  expect(textoDe(app)).toContain(`${NOTA} ${PERGUNTA} região=outro_lugar`)
  expect(montou).toHaveBeenCalledOnce()
  // Nem a região, nem o idioma do documento, nem uma nota: nenhuma linha do banco mudou.
  expect(await retrato()).toEqual(antes)
  expect(disco.guardadas.idioma).toBe('en-CA')
})
