// Compila o app de iOS neste computador e envia ao TestFlight, sem o EAS.
// Uso: npm run build:ios e depois npm run testflight:ios
// Precisa de APPLE_KEY_ID e APPLE_ISSUER_ID, e do arquivo AuthKey_<id>.p8 fora do repositório.
import { spawnSync } from 'node:child_process'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const saida = join(raiz, 'ios/build/testflight')
const arquivo = join(saida, 'FocusFoxFun.xcarchive')

function parar(mensagem) {
  console.error(mensagem)
  process.exit(1)
}

function autenticacao() {
  const id = process.env.APPLE_KEY_ID
  const emissor = process.env.APPLE_ISSUER_ID
  const caminho = process.env.APPLE_KEY_PATH
  if (!id || !emissor) parar('Defina APPLE_KEY_ID e APPLE_ISSUER_ID.')
  const pastas = ['.appstoreconnect/private_keys', '.private_keys', 'private_keys', 'keys']
  const chave = [
    caminho,
    ...pastas.map((pasta) => join(homedir(), pasta, `AuthKey_${id}.p8`)),
  ].find((candidata) => candidata && existsSync(candidata))
  if (!chave) parar('Não achei o arquivo .p8 da chave. Diga onde ele está em APPLE_KEY_PATH.')
  return [
    '-allowProvisioningUpdates',
    ...['-authenticationKeyPath', chave],
    ...['-authenticationKeyID', id],
    ...['-authenticationKeyIssuerID', emissor],
  ]
}

/** A saída inteira vai para um arquivo. Na tela ficam só os erros. */
function xcodebuild(etapa, argumentos) {
  mkdirSync(saida, { recursive: true })
  const registro = join(saida, `${etapa}.log`)
  const destino = openSync(registro, 'w')
  console.log(`${etapa}: em andamento. Registro em ${registro}`)
  const { status } = spawnSync('xcodebuild', [...argumentos, ...autenticacao()], {
    cwd: raiz,
    stdio: ['ignore', destino, destino],
  })
  closeSync(destino)
  if (status === 0) return
  const linhas = readFileSync(registro, 'utf8').split('\n')
  const erros = linhas.filter((linha) => /error:|\*\* .* FAILED/i.test(linha))
  parar([...new Set(erros.length ? erros : linhas.slice(-20))].slice(0, 30).join('\n'))
}

function compilar() {
  rmSync(arquivo, { recursive: true, force: true })
  xcodebuild('compilar', [
    'archive',
    ...['-workspace', 'ios/FocusFoxFun.xcworkspace'],
    ...['-scheme', 'FocusFoxFun'],
    ...['-configuration', 'Release'],
    ...['-destination', 'generic/platform=iOS'],
    ...['-derivedDataPath', join(saida, 'derivados')],
    ...['-archivePath', arquivo],
  ])
  console.log(`Pronto: ${arquivo}`)
}

function enviar() {
  if (!existsSync(arquivo)) parar('Não há build para enviar. Rode antes: npm run build:ios')
  // O build leva rascunhos: a Apple recusa mandar este a testadores externos ou à loja.
  // Veja docs/adr/0008-trava-de-conteudo.md. O número do build, quem escolhe é o Xcode.
  const opcoes = join(saida, 'ExportOptions.plist')
  writeFileSync(
    opcoes,
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>signingStyle</key><string>automatic</string>
  <key>testFlightInternalTestingOnly</key><true/>
  <key>manageAppVersionAndBuildNumber</key><true/>
  <key>uploadSymbols</key><true/>
</dict>
</plist>
`,
  )
  xcodebuild('enviar', [
    '-exportArchive',
    ...['-archivePath', arquivo],
    ...['-exportPath', join(saida, 'exportado')],
    ...['-exportOptionsPlist', opcoes],
  ])
  console.log('Enviado. A Apple ainda processa o build antes de ele aparecer no TestFlight.')
}

const etapas = { compilar, enviar }
const etapa = etapas[process.argv[2]]
if (!etapa) parar(`Diga a etapa: ${Object.keys(etapas).join(' ou ')}.`)
etapa()
