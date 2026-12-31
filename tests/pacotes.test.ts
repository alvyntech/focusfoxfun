import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { exigirEnderecoDoPiloto } from '../scripts/piloto/endereco'
import { TEXTOS_DO_PILOTO } from '../src/locales/piloto/index.piloto'
import { catalogoAprovado } from './apoio/catalogo-aprovado'
import { dasBibliotecas, pedidas, retiradasDoRelease } from './apoio/permissoes'
import { copiarProjeto, raiz } from './apoio/projeto'

// Gera o JavaScript e os projetos nativos dos dois pacotes, em cópias com aprovações fictícias, e procura
// neles o que é só do piloto. Não compila o código nativo: isso fica com o build de verdade.
const ENDERECO = 'piloto@ficticio.test'
type Pacote = 'piloto' | 'publico'
const copias: Partial<Record<Pacote, string>> = {}

function gerar(pacote: Pacote) {
  const copia = copiarProjeto()
  copias[pacote] = copia
  const catalogo = catalogoAprovado()
  for (const idioma of ['pt-BR', 'en-CA'] as const)
    for (const tipo of ['brincadeiras', 'microaulas'] as const)
      writeFileSync(
        join(copia, `src/conteudo/${tipo}.${idioma}.json`),
        JSON.stringify(catalogo[idioma][tipo]),
      )
  // O Metro guarda o cache aqui. O do projeto apontaria para as rotas de outra pasta.
  const TMPDIR = join(copia, '.tmp')
  mkdirSync(TMPDIR)
  const env = {
    ...process.env,
    ...{ NODE_ENV: 'production' as const, CI: '1', EXPO_NO_TELEMETRY: '1', TMPDIR },
    // Vai também no público, para mostrar que ele não usa.
    ...{ FOCUSFOXFUN_PACOTE: pacote, EXPO_PUBLIC_EMAIL_DO_PILOTO: ENDERECO },
  }
  const expo = (...argumentos: string[]) =>
    execFileSync(process.execPath, [join(raiz, 'node_modules/expo/bin/cli'), ...argumentos], {
      cwd: copia,
      env,
      stdio: 'pipe',
    })
  expo('prebuild', '--no-install')
  // Sem minificar nem virar bytecode, para os nomes continuarem legíveis.
  expo('export', '--platform', 'android', '--no-minify', '--no-bytecode')
}

beforeAll(() => {
  gerar('piloto')
  gerar('publico')
}, 600_000)
afterAll(() => {
  for (const copia of Object.values(copias)) rmSync(copia, { recursive: true, force: true })
})

const ler = (pacote: Pacote, caminho: string) =>
  readFileSync(join(copias[pacote]!, caminho), 'utf8')

function bundle(pacote: Pacote): string {
  const pasta = 'dist/_expo/static/js/android'
  const [arquivo] = readdirSync(join(copias[pacote]!, pasta))
  return ler(pacote, `${pasta}/${arquivo}`)
}

/** Os módulos do expo-notifications e do que vem com ele que o build compilaria. */
function modulos(pacote: Pacote, plataforma: 'android' | 'apple'): string[] {
  const [arquivo, lista] =
    plataforma === 'android'
      ? [
          'android/settings.gradle',
          /^expoAutolinking\.exclude = \[(.*)\]\nexpoAutolinking\.useExpo/m,
        ]
      : ['ios/Podfile', /^ {2}use_expo_modules!\(exclude: \[(.*)\]\)$/m]
  const fora = lista.exec(ler(pacote, arquivo as string))![1]!.match(/[a-z-]+/g)!
  const saida = execFileSync(
    process.execPath,
    [
      join(raiz, 'node_modules/expo-modules-autolinking/bin/expo-modules-autolinking.js'),
      ...['resolve', '--platform', plataforma, '--json', '--exclude', ...fora],
    ],
    { cwd: raiz, encoding: 'utf8' },
  )
  const { modules } = JSON.parse(saida) as { modules: { packageName: string }[] }
  expect(modules.length).toBeGreaterThan(5)
  return modules
    .map(({ packageName }) => packageName)
    .filter((nome) => /^expo-(notifications|application)$/.test(nome))
}

const SO_DO_PILOTO = [
  ENDERECO,
  'ExpoNotificationScheduler',
  'mensagem-da-semana',
  TEXTOS_DO_PILOTO['pt-BR'].lembrete.aviso,
  TEXTOS_DO_PILOTO['en-CA'].lembrete.aviso,
  'cancelAllScheduledNotificationsAsync',
]

describe('o JavaScript', () => {
  it.each(SO_DO_PILOTO)('o do piloto tem “%s”, e o público não', (trecho) => {
    expect(bundle('piloto')).toContain(trecho)
    expect(bundle('publico')).not.toContain(trecho)
  })

  it('nem o do piloto tem o que pede um token de push', () => {
    expect(bundle('piloto')).not.toMatch(/ExpoPushTokenManager|getDevicePushToken|getExpoPushToken/)
  })
})

describe('os projetos nativos', () => {
  it.each(['android', 'apple'] as const)(
    'em %s, só o piloto compila a biblioteca',
    (plataforma) => {
      expect(modulos('piloto', plataforma)).toEqual(['expo-notifications'])
      expect(modulos('publico', plataforma)).toEqual([])
    },
  )

  it('o público não cita notificações nem pede a permissão', () => {
    for (const arquivo of [
      ...['android/app/src/main/AndroidManifest.xml', 'android/app/build.gradle'],
      ...['ios/FocusFoxFun/Info.plist', 'ios/FocusFoxFun/FocusFoxFun.entitlements'],
    ])
      expect(ler('publico', arquivo)).not.toMatch(/notif|firebase|aps-environment/i)
  })

  it('o piloto não tem push no iPhone nem arquivo do Google', () => {
    expect(ler('piloto', 'ios/FocusFoxFun/FocusFoxFun.entitlements')).not.toContain(
      'aps-environment',
    )
    expect(ler('piloto', 'ios/FocusFoxFun/Info.plist')).not.toContain('remote-notification')
    for (const arquivo of ['android/build.gradle', 'android/app/build.gradle'])
      expect(ler('piloto', arquivo)).not.toMatch(/google-services|gms/)
    expect(readdirSync(join(copias.piloto!, 'android/app'))).not.toContain('google-services.json')
  })

  it('o piloto tira o Firebase que a biblioteca declara no Android', () => {
    expect(ler('piloto', 'android/app/build.gradle')).toMatch(
      /configurations\.configureEach \{\n\s*exclude group: 'com\.google\.firebase'\n\}/,
    )
    expect(ler('piloto', 'android/app/src/main/AndroidManifest.xml')).toContain(
      'android:name="expo.modules.notifications.service.ExpoFirebaseMessagingService" tools:node="remove"',
    )
    expect(ler('piloto', 'android/app/proguard-rules.pro')).toContain(
      '-dontwarn com.google.firebase.**',
    )
  })
})

// Se falhar depois de instalar algo, decida se o app usa a permissão. Se não usa, ela entra em
// plugins/permissoes-do-android.js. Se usa, entra na lista daqui, com o motivo em
// docs/privacidade/permissoes-do-android.md.
describe('as permissões que ficam no release do Android', () => {
  it.each<[Pacote, string[]]>([
    ['publico', []],
    [
      'piloto',
      ['android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'],
    ],
  ])('no %s, só as decididas', (pacote, decididas) => {
    const projeto = copias[pacote]!
    const pedidos = [
      ...pedidas(ler(pacote, 'android/app/src/main/AndroidManifest.xml')),
      ...dasBibliotecas(projeto),
    ]
    expect(pedidos).toContain('android.permission.INTERNET')
    const retiradas = retiradasDoRelease(projeto)
    const ficam = new Set(pedidos.filter((nome) => !retiradas.includes(nome)))
    expect([...ficam].sort()).toEqual(decididas)
  })

  // Vêm do ShortcutBadger, que o Gradle baixa pronto: o teste acima não as vê.
  it('o piloto não pede para mexer no número do ícone', () => {
    expect(retiradasDoRelease(copias.piloto!)).toEqual(
      expect.arrayContaining([
        'android.permission.READ_APP_BADGE',
        'com.sec.android.provider.badge.permission.WRITE',
      ]),
    )
  })
})

// Sem o Firebase, uma classe que o use só pode ficar no caminho de push. Se uma versão nova mudar esta
// lista, confira de novo se agendar, mostrar e tocar continuam sem ele (ADR 0002).
it('no expo-notifications, o Firebase continua só onde já foi conferido', () => {
  const pasta = join(raiz, 'node_modules/expo-notifications/android/src/main/java')
  const comFirebase = readdirSync(pasta, { recursive: true, encoding: 'utf8' })
    .filter((arquivo) => /\.(kt|java)$/.test(arquivo))
    .filter((arquivo) => readFileSync(join(pasta, arquivo), 'utf8').includes('com.google.'))
    .map((arquivo) => arquivo.split(/[\\/]/).at(-1))
  expect(comFirebase.sort()).toEqual([
    ...['DebugLogging.kt', 'ExpoFirebaseMessagingService.kt'],
    ...['FirebaseMessagingDelegate.kt', 'FirebaseMessagingDelegate.kt'],
    ...['FirebaseNotificationTrigger.kt', 'NotificationSerializer.java', 'PushTokenModule.kt'],
    ...['RemoteMessageSerializer.java', 'RemoteNotificationContent.kt'],
    'TopicSubscriptionModule.kt',
  ])
})

describe('o endereço do piloto', () => {
  it('sem ele, o Metro para só no pacote do piloto', () => {
    const carregar = (pacote: string) => {
      const env: NodeJS.ProcessEnv = { ...process.env, FOCUSFOXFUN_PACOTE: pacote }
      delete env.EXPO_PUBLIC_EMAIL_DO_PILOTO
      return spawnSync(process.execPath, ['-e', "require('./metro.config.js')"], {
        ...{ cwd: raiz, env, encoding: 'utf8' },
      })
    }
    const piloto = carregar('piloto')
    expect(piloto.status).not.toBe(0)
    expect(piloto.stderr).toContain('EXPO_PUBLIC_EMAIL_DO_PILOTO')
    expect(carregar('publico').stderr).not.toContain('EXPO_PUBLIC_EMAIL_DO_PILOTO')
    expect(carregar('desenvolvimento').status).toBe(0)
  })

  it('precisa ser um endereço só, que não mude o link', () => {
    expect(() => exigirEnderecoDoPiloto(ENDERECO)).not.toThrow()
    for (const errado of ['', 'piloto', ' a@b.test', 'a@b.test?cc=c@d.test', 'a@b.test,c@d.test '])
      expect(() => exigirEnderecoDoPiloto(errado), errado).toThrow()
  })
})
