# Permissões do Android

O release público do FocusFoxFun não pede nenhuma permissão à família. O do piloto pede uma, para mostrar o lembrete semanal, e só se a família o ligar. Nenhum dos dois tem acesso à internet. O modelo de projeto do Expo e algumas bibliotecas trazem permissões que o app não usa, e `plugins/permissoes-do-android.js` as retira do release.

## O que fica

| Permissão | De onde vem | Por que fica |
|---|---|---|
| `com.alvyntech.focusfoxfun.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | `androidx.core` | É do próprio app. Impede que outros apps mandem avisos a receptores internos nas versões antigas do Android. Não dá acesso a nada nem aparece para a família |

Só no piloto, com o `expo-notifications` ([ADR 0002](../adr/0002-notificacao-local-sem-fcm.md)):

| Permissão | Por que fica |
|---|---|
| `POST_NOTIFICATIONS` | Mostra o lembrete semanal. A partir do Android 13, o sistema pergunta à família quando ela liga o lembrete em Ajustes |
| `RECEIVE_BOOT_COMPLETED` | Remarca os avisos quando o aparelho reinicia. O sistema não pergunta nada |

## O que sai

| Permissão | De onde vem | Por que o app não precisa |
|---|---|---|
| `INTERNET` | Modelo do Expo e `expo-file-system` | O app não usa rede. As páginas oficiais abrem no navegador, e as ligações, no telefone |
| `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` | Modelo do Expo e `expo-file-system` | O app grava na própria pasta. Fora dela, só no arquivo ou na pasta que a família escolhe nas telas do sistema, que dão acesso apenas àquilo |
| `SYSTEM_ALERT_WINDOW` | Modelo do Expo | Serve às ferramentas de desenvolvimento, que desenham por cima da tela |
| `VIBRATE` | Modelo do Expo | O app não vibra, e o lembrete do piloto é marcado sem vibração |
| `USE_BIOMETRIC`, `USE_FINGERPRINT` | `androidx.biometric`, trazida pelo `expo-secure-store` | A chave do diário não pede biometria ([ADR 0007](../adr/0007-chave-e-abertura-do-banco.md)). A biblioteca só a consulta com `requireAuthentication`, que o app não usa |
| `MODIFY_AUDIO_SETTINGS` | `expo-audio` | Serve para mudar a saída de som do aparelho. Sem ela, o Android ignora esse pedido, e tocar um som não depende dela |
| `ACCESS_NETWORK_STATE`, `WAKE_LOCK` | `androidx.media3`, trazida pelo `expo-audio` | Servem para ouvir pela rede e com a tela apagada. Os sons vão dentro do app e só tocam com ele aberto |
| 16 permissões do número no ícone, como `READ_APP_BADGE` e as da Samsung, Huawei e Sony | `ShortcutBadger`, trazida pelo `expo-notifications`, só no piloto | O lembrete não põe número no ícone. A lista está no plugin |

O `expo-audio` também pediria o microfone e o serviço de áudio em segundo plano. As opções dele no `app.json` desligam os dois nos dois builds.

## O build de desenvolvimento

Fica com todas. Ele precisa da internet para receber o código do Metro, e o menu de desenvolvimento desenha por cima da tela. Por isso as retiradas estão em `android/app/src/release/`, e não em `blockedPermissions`, do `app.json`, que valeria para os dois builds.

Consequência: um código que use a rede funciona no desenvolvimento e falha no release.

## Como conferir

- `tests/pacotes.test.ts` gera os projetos do piloto e do público e falha se o modelo do Expo ou uma biblioteca com código em `node_modules` pedir uma permissão sem decisão.
- O teste não vê as bibliotecas que o Gradle baixa prontas. Antes de cada distribuição, confira o arquivo final com `bundletool dump manifest --bundle app.aab` ou na página do build na Play Console.
- Em 31/12/2026, juntamos os manifestos com a ferramenta do Android (`manifest-merger` 32.2.1), fora do Gradle e com a maior parte das bibliotecas baixadas. O release público ficou só com a permissão da primeira tabela, o do piloto ganhou só as duas da segunda, e o de desenvolvimento manteve a internet. O app ainda não foi compilado, então o arquivo final não foi conferido.
