import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { IDIOMAS_LIBERADOS } from '@/domain/conteudo'

// Gera os projetos nativos como o build faz, em uma cópia, e lê o resultado. É aqui que aparece um
// app.json sem SQLCipher ou uma atualização do Expo que mude o código em que os plugins se encaixam.
// Não compila nada: se o código gerado funciona, quem diz é o aparelho.
const raiz = fileURLToPath(new URL('..', import.meta.url))
const NAO_COPIAR = ['.git', '.claude', '.expo', 'node_modules', 'android', 'ios', 'dist']
let projeto: string
let compiladosDoCodigo: Record<'android' | 'ios', string[]>
const ler = (caminho: string) => readFileSync(join(projeto, caminho), 'utf8')

const doCodigo = (plataforma: string): string[] =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        join(raiz, 'node_modules/expo-modules-autolinking/bin/expo-modules-autolinking.js'),
        ...['resolve', '--platform', plataforma, '--json'],
      ],
      { cwd: projeto, encoding: 'utf8' },
    ),
  ).configuration.buildFromSource

beforeAll(() => {
  projeto = mkdtempSync(join(tmpdir(), 'pipali-nativo-'))
  for (const item of readdirSync(raiz)) {
    if (NAO_COPIAR.includes(item)) continue
    cpSync(join(raiz, item), join(projeto, item), { recursive: true })
  }
  symlinkSync(join(raiz, 'node_modules'), join(projeto, 'node_modules'))
  execFileSync(
    process.execPath,
    [join(raiz, 'node_modules/expo/bin/cli'), 'prebuild', '--no-install'],
    { cwd: projeto, env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' }, stdio: 'pipe' },
  )
  compiladosDoCodigo = { android: doCodigo('android'), ios: doCodigo('ios') }
}, 180_000)

afterAll(() => rmSync(projeto, { recursive: true, force: true }))

describe('SQLCipher', () => {
  it('está ligado no Android', () => {
    expect(ler('android/gradle.properties')).toMatch(/^expo\.sqlite\.useSQLCipher=true$/m)
  })

  it('está ligado no iOS', () => {
    expect(JSON.parse(ler('ios/Podfile.properties.json'))).toMatchObject({
      'expo.sqlite.useSQLCipher': 'true',
    })
  })

  // O binário pronto que vem no pacote usa o SQLite comum.
  it.each(['android', 'ios'] as const)(
    'o expo-sqlite é compilado do código em %s',
    (plataforma) => {
      expect(compiladosDoCodigo[plataforma]).toContain('expo-sqlite')
    },
  )
})

describe('backup do sistema', () => {
  it('fica desligado no Android', () => {
    const manifesto = ler('android/app/src/main/AndroidManifest.xml')
    expect(manifesto).toContain('android:allowBackup="false"')
    expect(manifesto).toContain('android:dataExtractionRules="@xml/regras_de_extracao"')
  })

  it('não leva o banco nem a chave para outro Android', () => {
    const regras = ler('android/app/src/main/res/xml/regras_de_extracao.xml')
    expect(regras).not.toContain('<include')
    for (const secao of ['cloud-backup', 'device-transfer']) {
      const conteudo = regras.split(`<${secao}>`)[1]?.split(`</${secao}>`)[0]
      for (const dominio of ['root', 'file', 'database', 'sharedpref', 'external']) {
        expect(conteudo).toContain(`<exclude domain="${dominio}" path="."/>`)
      }
    }
  })

  it('não leva a pasta do banco no iPhone', () => {
    const inicio = ler('ios/Pipali/AppDelegate.swift')
    const marcacao = inicio.indexOf('foraDoBackup.isExcludedFromBackup = true')
    expect(marcacao).toBeGreaterThan(-1)
    expect(marcacao).toBeLessThan(inicio.indexOf('let delegate = ReactNativeDelegate()'))
    expect(inicio).toContain('.appendingPathComponent("SQLite", isDirectory: true)')
  })
})

describe('permissões do Android', () => {
  const PEDIDO = /<uses-permission\b[^>]*android:name="([^"]+)"[^>]*>/g
  const pedidas = (manifesto: string) => [...manifesto.matchAll(PEDIDO)].map(([, nome]) => nome!)
  const principal = () => ler('android/app/src/main/AndroidManifest.xml')

  /** As que o Gradle tira do release, venham do app ou de uma biblioteca. */
  const retiradas = () =>
    [...ler('android/app/src/release/AndroidManifest.xml').matchAll(PEDIDO)]
      .filter(([pedido]) => pedido.includes('tools:node="remove"'))
      .map(([, nome]) => nome!)

  /** As das bibliotecas com código em node_modules. As que o Gradle baixa prontas não aparecem aqui. */
  function dasBibliotecas() {
    const { packages } = JSON.parse(ler('package-lock.json')) as { packages: object }
    return Object.keys(packages)
      .filter((pacote) => pacote.startsWith('node_modules/'))
      .flatMap((pacote) =>
        ['main', 'release'].map((tipo) =>
          join(raiz, pacote, 'android/src', tipo, 'AndroidManifest.xml'),
        ),
      )
      .filter(existsSync)
      .flatMap((manifesto) => pedidas(readFileSync(manifesto, 'utf8')))
  }

  // Se falhar depois de instalar algo, decida se o app usa a permissão. Se não usa, ela entra em
  // plugins/permissoes-do-android.js. Se usa, entra na lista daqui, com o motivo na documentação.
  it('nenhuma chega ao release sem decisão', () => {
    const daBiblioteca = dasBibliotecas()
    expect(daBiblioteca).toContain('android.permission.INTERNET')
    const ficam = [...pedidas(principal()), ...daBiblioteca].filter(
      (nome) => !retiradas().includes(nome),
    )
    expect(ficam).toEqual([])
  })

  it('tira a biometria, que vem de uma biblioteca baixada pelo Gradle', () => {
    expect(retiradas()).toEqual(
      expect.arrayContaining([
        'android.permission.USE_BIOMETRIC',
        'android.permission.USE_FINGERPRINT',
      ]),
    )
  })

  it('tira o que o tocador de som traz pelo Gradle', () => {
    expect(retiradas()).toEqual(
      expect.arrayContaining([
        'android.permission.ACCESS_NETWORK_STATE',
        'android.permission.WAKE_LOCK',
      ]),
    )
  })

  it('o build de desenvolvimento continua com internet, para falar com o Metro', () => {
    expect(pedidas(principal())).toContain('android.permission.INTERNET')
    for (const tipo of ['main', 'debug', 'debugOptimized']) {
      expect(ler(`android/app/src/${tipo}/AndroidManifest.xml`)).not.toContain('node="remove"')
    }
  })
})

describe('imagem na lista de recentes', () => {
  it('no Android, o sistema não guarda a imagem, e a captura só é barrada até o 12', () => {
    const [, criacao] = /fun onCreate\(.*?\{\n(.*?)\n  \}\n/s.exec(
      ler('android/app/src/main/java/com/alvyntech/pipali/MainActivity.kt'),
    )!
    expect(criacao!.replace(/\s+/g, ' ')).toContain(
      'if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) { ' +
        'setRecentsScreenshotEnabled(false) } else { ' +
        'window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE) }',
    )
  })

  it('no iPhone, a cobertura é ligada ao abrir e segue a cena', () => {
    const inicio = ler('ios/Pipali/AppDelegate.swift')
    const abertura = inicio.slice(0, inicio.indexOf('return super.application'))
    expect(abertura).toContain('CoberturaNosRecentes.unica.ligar()')
    expect(inicio).toContain('#selector(cobrir), name: UIScene.willDeactivateNotification')
    expect(inicio).toContain('#selector(descobrir), name: UIScene.didActivateNotification')
    // Os avisos de cena só chegam se o app usar cenas, e com uma só basta uma cobertura.
    expect(ler('ios/Pipali/Info.plist').replace(/\s+/g, '')).toContain(
      '<key>UIApplicationSupportsMultipleScenes</key><false/>',
    )
  })
})

it('não pede Face ID, que o app não usa', () => {
  expect(ler('ios/Pipali/Info.plist')).not.toContain('NSFaceIDUsageDescription')
})

it('o som não pede microfone nem toca em segundo plano', () => {
  const manifesto = ler('android/app/src/main/AndroidManifest.xml')
  expect(manifesto).not.toMatch(/RECORD_AUDIO|FOREGROUND_SERVICE|expo\.modules\.audio/)
  expect(ler('ios/Pipali/Info.plist')).not.toMatch(/NSMicrophoneUsageDescription|UIBackgroundModes/)
})

// Sem isto, o iPhone mostraria a folha de compartilhar e o teclado em inglês para quem usa português.
it('declara no iPhone os idiomas liberados, e o francês não', () => {
  const [, declarados] = /<key>CFBundleLocalizations<\/key>\s*<array>(.*?)<\/array>/s.exec(
    ler('ios/Pipali/Info.plist'),
  )!
  expect(declarados!.match(/[a-z]{2}-[A-Z]{2}/g)).toEqual([...IDIOMAS_LIBERADOS])
})
