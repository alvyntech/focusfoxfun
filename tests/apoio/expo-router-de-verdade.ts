// O Expo Router de verdade nos testes, com as rotas, a pilha, as abas, os links e o Voltar dele. Só o que é
// nativo é de mentira. Importe antes de tudo o que use o expo-router:
//   import './apoio/expo-router-de-verdade'
//
// O vitest.config.mts não alcança o que o expo-router importa, porque quem carrega o pacote é o Node.
import { existsSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { createContext, createElement } from 'react'

import { peca, type Props } from './peca'
import * as reactNative from './react-native'
import * as areaSegura from './react-native-safe-area-context'

const nada = () => {}

/** O expo-router mede algumas peças pela `ref`, e aqui não há o que medir. */
const View = ({ ref: _, ...props }: Props) => createElement('View', props)

const juntar = (estilo: unknown): object =>
  Array.isArray(estilo)
    ? (Object.assign({}, ...estilo.map(juntar)) as object)
    : ((estilo || {}) as object)

/** Uma animação entre telas que já terminou. */
const animacao = () => ({
  start: (aoFim?: (fim: { finished: boolean }) => void) => aoFim?.({ finished: true }),
  stop: nada,
})
class Valor {
  setValue() {}
  interpolate() {
    return this
  }
}

const escutasDeLinks = new Set<(evento: { url: string }) => void>()
let linkInicial: string | null = null

/** O link que abre o app fechado. Nulo é abrir pelo ícone. */
export const comecarPeloLink = (url: string | null) => {
  linkInicial = url
}
/** Um link tocado com o app já aberto. Chame dentro de `act`. */
export const receberLink = (url: string) => escutasDeLinks.forEach((escuta) => escuta({ url }))
const ouvirLinks = (_: 'url', escuta: (evento: { url: string }) => void) => {
  escutasDeLinks.add(escuta)
  return { remove: () => void escutasDeLinks.delete(escuta) }
}

const { expo } = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8')) as {
  expo: { plugins: (string | [string, object])[] }
}
const doRoteador = expo.plugins.find((plugin) => plugin[0] === 'expo-router')?.[1]

const trocas: Record<string, object> = {
  'react-native': {
    ...reactNative,
    View,
    Image: peca('Image'),
    Platform: Object.assign(reactNative.Platform, {
      select: (opcoes: Record<string, unknown>) =>
        opcoes[reactNative.Platform.OS] ?? opcoes.native ?? opcoes.default,
    }),
    StyleSheet: { ...reactNative.StyleSheet, flatten: juntar, hairlineWidth: 1 },
    Animated: {
      ...reactNative.Animated,
      Text: reactNative.Text,
      Value: Valor,
      timing: animacao,
      spring: animacao,
      parallel: animacao,
      add: () => new Valor(),
      event: () => nada,
      createAnimatedComponent: (Componente: unknown) => Componente,
    },
    Easing: { bezier: () => nada, in: () => nada, out: () => nada, inOut: () => nada },
    Dimensions: { get: () => ({ width: reactNative.sistema.largura, height: 640 }) },
    I18nManager: { isRTL: false, getConstants: () => ({ isRTL: false }) },
    Linking: { getInitialURL: async () => linkInicial, addEventListener: ouvirLinks },
    NativeComponentRegistry: { get: (nome: string) => peca(nome) },
    StatusBar: { currentHeight: 24 },
  },
  'react-native/Libraries/Components/View/ReactNativeStyleAttributes': {},
  'react-native-safe-area-context': {
    ...areaSegura,
    SafeAreaProvider: peca('SafeAreaProvider'),
    SafeAreaInsetsContext: createContext(areaSegura.margens),
    SafeAreaFrameContext: createContext(null),
    initialWindowMetrics: null,
  },
  'react-native-screens': {
    screensEnabled: () => true,
    isSearchBarAvailableForCurrentPlatform: false,
    compatibilityFlags: {},
    featureFlags: { experiment: {}, stable: {} },
    ScreenStack: peca('ScreenStack'),
    ScreenStackItem: peca('ScreenStackItem'),
    ScreenContainer: peca('ScreenContainer'),
    Screen: peca('Screen'),
    Tabs: {},
  },
  'react-native-screens/experimental': {},
  'expo-constants': {
    __esModule: true,
    default: { expoConfig: { ...expo, extra: { router: doRoteador } } },
  },
  'expo-glass-effect': { isLiquidGlassAvailable: () => false },
  'expo-linking': {
    createURL: (rota: string) => `focusfoxfun://${rota}`,
    getLinkingURL: () => linkInicial,
    addEventListener: ouvirLinks,
    unwrapDevLaunchURL: (url: string) => url,
  },
  'expo-status-bar': { StatusBar: () => null, useVerticalBarEdgeIOS: () => null },
  expo: {
    Platform: reactNative.Platform,
    requireNativeModule: () => ({}),
    requireOptionalNativeModule: () => null,
    requireNativeView: (nome: string) => peca(nome),
  },
  'expo/dom': { IS_DOM: false },
  'expo/dom/global': { addGlobalDomEventListener: () => nada },
}

Object.assign(globalThis, {
  __trocasDoExpoRouter: trocas,
  __DEV__: false,
  // Como no React Native. Sem ela, o expo-router acha que está em um servidor e ignora os links.
  window: globalThis,
  requestAnimationFrame: (acao: () => void) => setTimeout(acao, 0),
  cancelAnimationFrame: clearTimeout,
})

const TROCA = 'troca:'
registerHooks({
  resolve(nome, contexto, seguir) {
    if (nome in trocas) return { url: TROCA + nome, format: 'commonjs', shortCircuit: true }
    // Como o Metro: o arquivo do sistema vem antes do comum, que muitas vezes é o da web.
    if (nome.startsWith('.') && contexto.parentURL?.includes('/node_modules/expo-router/')) {
      for (const sistema of [reactNative.Platform.OS, 'native']) {
        const arquivo = new URL(`${nome.replace(/\.js$/, '')}.${sistema}.js`, contexto.parentURL)
        if (existsSync(arquivo)) return { url: arquivo.href, shortCircuit: true }
      }
    }
    return seguir(nome, contexto)
  },
  load(url, contexto, seguir) {
    const commonjs = (source: string) => ({ format: 'commonjs', shortCircuit: true, source })
    if (url.startsWith(TROCA)) {
      const nome = JSON.stringify(url.slice(TROCA.length))
      return commonjs(`module.exports = globalThis.__trocasDoExpoRouter[${nome}]`)
    }
    if (/\.(png|xml)$/.test(url)) return commonjs('module.exports = 1')
    return seguir(url, contexto)
  },
})
