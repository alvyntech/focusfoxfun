/**
 * A notificação semanal existe só no pacote do piloto, e sem Firebase. Nos outros pacotes, a biblioteca não
 * é compilada: nem o código nem as permissões dela entram. Veja docs/adr/0002-notificacao-local-sem-fcm.md.
 */
const { appendFileSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const {
  AndroidConfig,
  createRunOncePlugin,
  withAndroidManifest,
  withAppBuildGradle,
  withDangerousMod,
  withPodfile,
  withSettingsGradle,
} = require('expo/config-plugins')
const { escolherPacote } = require('../src/domain/conteudo.ts')

// Vem junto com expo-notifications, só serve ao token de push e traz a consulta de origem da instalação.
const SO_PARA_PUSH = 'expo-application'

/** Troca um trecho do projeto gerado. Se uma versão do Expo mudar o trecho, o build para e avisa. */
function trocar(texto, antes, depois) {
  if (texto.includes(depois)) return texto
  if (!texto.includes(antes)) throw new Error(`lembrete-do-piloto: não achei “${antes}”`)
  return texto.replace(antes, depois)
}

function semCompilar(config, pacotes) {
  const lista = `[${pacotes.map((pacote) => `'${pacote}'`).join(', ')}]`
  config = withSettingsGradle(config, (mod) => {
    const ligar = 'expoAutolinking.useExpoModules()'
    mod.modResults.contents = trocar(
      mod.modResults.contents,
      ligar,
      `expoAutolinking.exclude = ${lista}\n${ligar}`,
    )
    return mod
  })
  return withPodfile(config, (mod) => {
    mod.modResults.contents = trocar(
      mod.modResults.contents,
      'use_expo_modules!\n',
      `use_expo_modules!(exclude: ${lista})\n`,
    )
    return mod
  })
}

// O expo-notifications declara o firebase-messaging, que traz permissões e serviços do Google. As classes
// da biblioteca que o usam só servem a push, e o app não chama nenhuma.
const SEM_FIREBASE = `
configurations.configureEach {
    exclude group: 'com.google.firebase'
}
`

// O R8 para o build quando falta uma classe. Estas faltam de propósito.
const FALTAM_DE_PROPOSITO = `
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.tasks.**
`

function semFirebase(config) {
  config = withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(SEM_FIREBASE)) mod.modResults.contents += SEM_FIREBASE
    return mod
  })
  config = withDangerousMod(config, [
    'android',
    (mod) => {
      const regras = join(mod.modRequest.platformProjectRoot, 'app/proguard-rules.pro')
      if (!readFileSync(regras, 'utf8').includes(FALTAM_DE_PROPOSITO)) {
        appendFileSync(regras, FALTAM_DE_PROPOSITO)
      }
      return mod
    },
  ])
  return withAndroidManifest(config, (mod) => {
    mod.modResults = AndroidConfig.Manifest.ensureToolsAvailable(mod.modResults)
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults)
    const nome = 'expo.modules.notifications.service.ExpoFirebaseMessagingService'
    app.service = (app.service ?? []).filter(({ $ }) => $['android:name'] !== nome)
    app.service.push({ $: { 'android:name': nome, 'tools:node': 'remove' } })
    return mod
  })
}

module.exports = (config) => {
  if (escolherPacote(process.env.FOCUSFOXFUN_PACOTE) !== 'piloto') {
    // O prebuild aplica sozinho o plugin da biblioteca, com push ligado, se ninguém o aplicou antes.
    const nenhum = createRunOncePlugin((semMudar) => semMudar, 'expo-notifications')
    return semCompilar(nenhum(config), ['expo-notifications', SO_PARA_PUSH])
  }
  const { default: comNotificacoes } = require('expo-notifications/app.plugin')
  config = comNotificacoes(config, {
    enableRemoteNotifications: false,
    icon: './assets/marca/icone-android-mono.png',
  })
  return semFirebase(semCompilar(config, [SO_PARA_PUSH]))
}
