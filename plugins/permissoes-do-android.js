/**
 * Tira do build de release as permissões que o app não usa. O modelo do Expo e algumas bibliotecas as pedem
 * por conta própria. Quem usa cada uma e o que fica: docs/privacidade/permissoes-do-android.md.
 */
const { mkdirSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const { withDangerousMod } = require('expo/config-plugins')

const DISPENSADAS = [
  'android.permission.INTERNET',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.VIBRATE',
  'android.permission.USE_BIOMETRIC',
  'android.permission.USE_FINGERPRINT',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.WAKE_LOCK',
  // Do ShortcutBadger 1.1.22, que vem com o expo-notifications no piloto e põe um número no ícone do app.
  'com.sec.android.provider.badge.permission.READ',
  'com.sec.android.provider.badge.permission.WRITE',
  'com.htc.launcher.permission.READ_SETTINGS',
  'com.htc.launcher.permission.UPDATE_SHORTCUT',
  'com.sonyericsson.home.permission.BROADCAST_BADGE',
  'com.sonymobile.home.permission.PROVIDER_INSERT_BADGE',
  'com.anddoes.launcher.permission.UPDATE_COUNT',
  'com.majeur.launcher.permission.UPDATE_BADGE',
  'com.huawei.android.launcher.permission.CHANGE_BADGE',
  'com.huawei.android.launcher.permission.READ_SETTINGS',
  'com.huawei.android.launcher.permission.WRITE_SETTINGS',
  'android.permission.READ_APP_BADGE',
  'com.oppo.launcher.permission.READ_SETTINGS',
  'com.oppo.launcher.permission.WRITE_SETTINGS',
  'me.everything.badger.permission.BADGE_COUNT_READ',
  'me.everything.badger.permission.BADGE_COUNT_WRITE',
]

const MANIFESTO = `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">
${DISPENSADAS.map((nome) => `  <uses-permission android:name="${nome}" tools:node="remove"/>`).join('\n')}
</manifest>
`

// Fica na pasta do release, e não no manifesto principal nem em `blockedPermissions`: o build de
// desenvolvimento precisa da internet para falar com o Metro. Na junção dos manifestos, o do release é o
// que mais manda, então tira também o que vem das bibliotecas.
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      const pasta = join(mod.modRequest.platformProjectRoot, 'app/src/release')
      mkdirSync(pasta, { recursive: true })
      writeFileSync(join(pasta, 'AndroidManifest.xml'), MANIFESTO)
      return mod
    },
  ])
