import { act, type ReactElement } from 'react'
import { createRoot, type TestInstance } from 'test-renderer'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

export async function renderizar(elemento: ReactElement) {
  const raiz = createRoot()
  await act(async () => raiz.render(elemento))
  return raiz.container
}

export type Estilo = Record<string, unknown>

/** Junta os estilos em um objeto só, como o React Native faz. */
export function estiloDe(no: TestInstance): Estilo {
  const juntar = (estilo: unknown): Estilo =>
    Array.isArray(estilo) ? Object.assign({}, ...estilo.map(juntar)) : ((estilo || {}) as Estilo)
  return juntar(no.props.style)
}

export const textoDe = (no: TestInstance): string =>
  no.children.map((filho) => (typeof filho === 'string' ? filho : textoDe(filho))).join('')

export const todos = (no: TestInstance, ...tipos: string[]) =>
  no.queryAll(({ type }) => tipos.includes(type))
