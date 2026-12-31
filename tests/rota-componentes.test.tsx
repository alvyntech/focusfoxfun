import { afterEach, expect, it, vi } from 'vitest'

import { renderizar, todos } from './apoio/renderizar'

const router = vi.hoisted(() => ({ dismissTo: vi.fn() }))
vi.mock('expo-router', async () => ({
  ...(await import('./apoio/foco')),
  useRouter: () => router,
}))

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.resetModules()
})

async function abrirRota(desenvolvimento: boolean) {
  vi.stubGlobal('__DEV__', desenvolvimento)
  const { default: Componentes } = await import('../app/componentes')
  return renderizar(<Componentes />)
}

it('na versão de produção, a rota da tela interna volta ao início', async () => {
  const tela = await abrirRota(false)
  expect(router.dismissTo).toHaveBeenCalledExactlyOnceWith('/')
  expect(todos(tela, 'Pressable')).toEqual([])
})

it('em desenvolvimento, a rota abre a tela interna', async () => {
  const tela = await abrirRota(true)
  await vi.waitFor(() => expect(todos(tela, 'Pressable')).not.toEqual([]))
  expect(router.dismissTo).not.toHaveBeenCalled()
})
