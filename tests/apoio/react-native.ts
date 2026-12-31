// Troca o React Native nos testes de componentes (veja vitest.config.mts). Cada peça vira um elemento
// com o mesmo nome e as mesmas props, o bastante para conferir estilos, papéis e toques sem simulador.
// Não mede layout: a palavra final é do aparelho. Acrescente aqui a peça que uma tela nova usar.
import { createElement, Fragment, useSyncExternalStore, type ReactNode } from 'react'

import { peca, type Props } from './peca'

export const View = peca('View')
export const Text = peca('Text')
export const TextInput = peca('TextInput')
export const Pressable = peca('Pressable')
export const KeyboardAvoidingView = peca('KeyboardAvoidingView')
export const ScrollView = ({ contentContainerStyle, children, ...props }: Props) =>
  createElement(
    'ScrollView',
    props,
    createElement('View', { style: contentContainerStyle }, children),
  )
/** Desenha todos os itens. Quantos ficam montados de verdade, quem diz é o aparelho. */
export const FlatList = <Item>({
  data,
  renderItem,
  keyExtractor,
  ListHeaderComponent,
  ListEmptyComponent,
  contentContainerStyle,
  ...props
}: {
  data: readonly Item[]
  renderItem: (linha: { item: Item }) => ReactNode
  keyExtractor: (item: Item) => string
  ListHeaderComponent?: ReactNode
  ListEmptyComponent?: ReactNode
  contentContainerStyle?: unknown
}) =>
  createElement(
    'FlatList',
    props,
    createElement(
      'View',
      { style: contentContainerStyle },
      ListHeaderComponent,
      data.length === 0 && ListEmptyComponent,
      ...data.map((item) =>
        createElement(Fragment, { key: keyExtractor(item) }, renderItem({ item })),
      ),
    ),
  )
export const Modal = ({ visible, ...props }: Props) =>
  visible ? createElement('Modal', props) : null

export const StyleSheet = {
  create: <T>(estilos: T) => estilos,
  absoluteFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
}

export const sistema = {
  modo: 'light' as 'light' | 'dark',
  /** O modo que o app fixou por cima do que o aparelho usa. */
  modoFixado: 'auto' as 'auto' | 'light' | 'dark',
  largura: 360,
  fontScale: 1,
  reduzirMovimento: false,
  anuncios: [] as string[],
}

/** A folha de compartilhamento do sistema. No teste, troque com vi.spyOn. */
export const Share = {
  share: async (_: { message: string }): Promise<{ action: string }> => ({
    action: 'sharedAction',
  }),
}

export const Platform = { OS: 'ios' as 'ios' | 'android' }

const escutasDoModo = new Set<() => void>()
export const Appearance = {
  setColorScheme: (modo: typeof sistema.modoFixado) => {
    sistema.modoFixado = modo
    escutasDoModo.forEach((escuta) => escuta())
  },
}
export const useColorScheme = () =>
  useSyncExternalStore(
    (escuta) => {
      escutasDoModo.add(escuta)
      return () => escutasDoModo.delete(escuta)
    },
    () => (sistema.modoFixado === 'auto' ? sistema.modo : sistema.modoFixado),
  )
export const useWindowDimensions = () => ({ width: sistema.largura, fontScale: sistema.fontScale })

type EscutaDoMovimento = (reduzir: boolean) => void
const escutasDoMovimento = new Set<EscutaDoMovimento>()
/** Como quando a pessoa liga “reduzir movimento” no aparelho com o app aberto. */
export const mudarMovimentoDoAparelho = (reduzir: boolean) => {
  sistema.reduzirMovimento = reduzir
  escutasDoMovimento.forEach((escuta) => escuta(reduzir))
}
export const AccessibilityInfo = {
  isReduceMotionEnabled: async () => sistema.reduzirMovimento,
  addEventListener: (_: 'reduceMotionChanged', escuta: EscutaDoMovimento) => {
    escutasDoMovimento.add(escuta)
    return { remove: () => void escutasDoMovimento.delete(escuta) }
  },
  announceForAccessibilityWithOptions: (texto: string) => sistema.anuncios.push(texto),
}

const escutasDoApp = new Set<(situacao: string) => void>()
export const AppState = {
  addEventListener: (_: 'change', escuta: (situacao: string) => void) => {
    escutasDoApp.add(escuta)
    return { remove: () => void escutasDoApp.delete(escuta) }
  },
}
/** Como quando a pessoa sai do app (`background`) e volta (`active`). */
export const mudarSituacaoDoApp = (situacao: 'active' | 'background') =>
  escutasDoApp.forEach((escuta) => escuta(situacao))

const escutasDoVoltar: (() => boolean)[] = []
export const BackHandler = {
  addEventListener: (_: 'hardwareBackPress', escuta: () => boolean) => {
    escutasDoVoltar.push(escuta)
    return { remove: () => void escutasDoVoltar.splice(escutasDoVoltar.indexOf(escuta), 1) }
  },
}
/** O Voltar do Android. Devolve `false` quando ninguém trata e o sistema sai do app. */
export const apertarVoltar = () => escutasDoVoltar.toReversed().some((escuta) => escuta())
