// Barra bibliotecas de anúncios, análise e telemetria, inclusive as que entram por meio de outra.
// Uso: npm run dependencias
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Tudo o que é publicado por estas organizações.
const ESCOPOS = [
  // Análise de uso e gravação de sessão
  '@adobe',
  '@amplitude',
  '@appmetrica',
  '@aptabase',
  '@contentsquare',
  '@fullstory',
  '@heap',
  '@hotjar',
  '@logrocket',
  '@mixpanel',
  '@openpanel',
  '@piwikpro',
  '@plausible-analytics',
  '@posthog',
  '@rudderstack',
  '@segment',
  '@snowplow',
  '@statsig',
  '@umami',
  '@userpilot',
  // Erros e desempenho
  '@bugsnag',
  '@datadog',
  '@dynatrace',
  '@embrace-io',
  '@grafana',
  '@honeybadger-io',
  '@newrelic',
  '@opentelemetry',
  '@sentry',
  '@sentry-internal',
  // Mensagens com rastreio
  '@braze',
  // Firebase, que também traz Analytics e Crashlytics
  '@firebase',
  '@react-native-firebase',
]

// O asterisco no fim vale para qualquer continuação do nome.
const NOMES = [
  // Anúncios e atribuição de instalação
  'appsflyer*',
  'expo-ads-*',
  'expo-tracking-transparency',
  'ironsource*',
  'react-native-ad-manager',
  'react-native-adjust',
  'react-native-admob*',
  'react-native-applovin*',
  'react-native-appsflyer',
  'react-native-branch',
  'react-native-chartboost',
  'react-native-fbads',
  'react-native-fbsdk*',
  'react-native-google-mobile-ads',
  'react-native-kochava*',
  'react-native-startapp',
  'react-native-tenjin',
  'react-native-tiktok-business*',
  'react-native-unity-ads',
  'react-native-vungle',
  'react-native-yandex-mobile-ads',
  'singular-react-native',
  'tiktok-business*',
  'yandex-mobile-ads',
  // Análise de uso e gravação de sessão
  '@microsoft/clarity*',
  '@microsoft/react-native-clarity',
  '@vercel/analytics',
  '@vercel/speed-insights',
  'amplitude-js',
  'appcenter*',
  'countly-sdk*',
  'expo-insights',
  'logrocket*',
  'matomo-tracker*',
  'mixpanel*',
  'posthog*',
  'react-native-appmetrica*',
  'react-native-flurry*',
  'react-native-matomo*',
  'react-native-mparticle',
  'react-native-smartlook*',
  'react-native-uxcam',
  'vexo-analytics',
  // Erros e desempenho
  'expo-observe',
  'instabug*',
  'newrelic*',
  'raygun*',
  'react-native-shake',
  'rollbar*',
  'sentry-expo',
  // Mensagens com rastreio
  'clevertap*',
  'onesignal*',
  'react-native-moengage*',
  'react-native-onesignal',
  // Firebase
  'expo-firebase-*',
  'firebase*',
]

export const ehProibida = (nome) =>
  ESCOPOS.some((escopo) => nome.startsWith(`${escopo}/`)) ||
  NOMES.some((regra) =>
    regra.endsWith('*') ? nome.startsWith(regra.slice(0, -1)) : nome === regra,
  )

/**
 * Lista as proibidas do package-lock.json, com o caminho de cada uma.
 * @param {{ packages?: Record<string, { name?: string }> }} lock
 * @returns {string[]}
 */
export function dependenciasProibidas({ packages }) {
  // Sem `packages`, a leitura não acharia nada e tudo pareceria em ordem.
  if (!packages) throw new Error('O package-lock.json não tem a lista "packages".')
  return Object.entries(packages)
    .filter(([caminho]) => caminho.includes('node_modules/'))
    .map(([caminho, { name }]) => ({
      caminho,
      // `name` só aparece quando a pasta tem outro nome, como em "erros": "npm:@sentry/browser".
      nome: name ?? caminho.slice(caminho.lastIndexOf('node_modules/') + 'node_modules/'.length),
    }))
    .filter(({ nome }) => ehProibida(nome))
    .map(({ nome, caminho }) => `${nome} (${caminho})`)
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arquivo = process.argv[2] ?? fileURLToPath(new URL('../package-lock.json', import.meta.url))
  const proibidas = dependenciasProibidas(JSON.parse(readFileSync(arquivo, 'utf8')))
  if (proibidas.length > 0) {
    console.error('O FocusFoxFun não leva anúncios, análise nem telemetria. Remova:')
    for (const proibida of proibidas) console.error(`  ${proibida}`)
    console.error('Para saber quem trouxe cada uma: npm explain <pacote>')
    process.exitCode = 1
  }
}
