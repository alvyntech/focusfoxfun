import { act, type ReactElement } from 'react'
import { createRoot, type TestInstance } from 'test-renderer'
import { expect } from 'vitest'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const abertas: ReturnType<typeof createRoot>[] = []

/** Para `afterEach`, quando o que ficou montado atrapalha o próximo teste, como quem escuta o Voltar. */
export const desmontarTudo = () =>
  act(async () => abertas.splice(0).forEach((raiz) => raiz.unmount()))

export async function renderizar(elemento: ReactElement) {
  const raiz = createRoot()
  abertas.push(raiz)
  await act(async () => raiz.render(elemento))
  return raiz.container
}

export type Estilo = Record<string, unknown>

/** Junta os estilos em um objeto só, como o React Native faz. */
export function estiloDe(no: TestInstance, pressed = false): Estilo {
  const juntar = (estilo: unknown): Estilo => {
    if (typeof estilo === 'function') return juntar(estilo({ pressed }))
    if (Array.isArray(estilo)) return Object.assign({}, ...estilo.map(juntar))
    return (estilo || {}) as Estilo
  }
  return juntar(no.props.style)
}

export const textoDe = (no: TestInstance): string =>
  no.children.map((filho) => (typeof filho === 'string' ? filho : textoDe(filho))).join('')

export const todos = (no: TestInstance, ...tipos: string[]) =>
  no.queryAll(({ type }) => tipos.includes(type))

const raizDe = (no: TestInstance): TestInstance => (no.parent ? raizDe(no.parent) : no)

/** O que o leitor de tela diz primeiro: o rótulo, o texto que o Android liga ao campo ou o que está dentro. */
export function nomeDe(no: TestInstance): string {
  const { accessibilityLabel, accessibilityLabelledBy } = no.props
  if (typeof accessibilityLabel === 'string') return accessibilityLabel
  if (typeof accessibilityLabelledBy !== 'string') return textoDe(no)
  return todos(raizDe(no), 'Text')
    .filter(({ props }) => props.nativeID === accessibilityLabelledBy)
    .map(textoDe)
    .join('')
}

/** Se a opção está marcada. O papel muda no iPhone, então olha os dois estados. */
export function estaMarcada({ props }: TestInstance) {
  const estado = props.accessibilityState as { checked?: boolean; selected?: boolean } | undefined
  return estado?.checked ?? estado?.selected
}

export function achar(no: TestInstance, tipo: string, texto: string) {
  const achado = todos(no, tipo).find((item) => nomeDe(item) === texto || textoDe(item) === texto)
  if (!achado) throw new Error(`Não achei ${tipo} com “${texto}”`)
  return achado
}

export async function tocar(no: TestInstance, tipo: string, texto: string) {
  const alvo = achar(no, tipo, texto)
  if (alvo.props.disabled) return
  await act(async () => (alvo.props.onPress as () => void)())
}

/**
 * Deixa terminar o que foi pedido ao banco de teste, que responde uma volta do Node por comando. Conta voltas,
 * e não tempo: com a máquina ocupada, alguns milissegundos passam antes de o banco responder.
 */
export const esperarOBanco = () =>
  act(async () => {
    for (let volta = 0; volta < 60; volta++) await new Promise((seguir) => setImmediate(seguir))
  })

/**
 * Espera o texto aparecer. O prazo é em tempo, e não em voltas: conferir a senha de uma cópia gasta
 * processador de verdade e demora mais quando outros testes rodam junto.
 */
export async function ate(app: TestInstance, texto: string) {
  const prazo = performance.now() + 10_000
  while (!textoDe(app).includes(texto) && performance.now() < prazo) {
    await act(async () => new Promise<void>((seguir) => setTimeout(seguir, 5)))
  }
  expect(textoDe(app)).toContain(texto)
}
