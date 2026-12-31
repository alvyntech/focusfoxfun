# Distribuir o piloto

O caminho do código até o celular das famílias, para a pessoa que tem acesso às contas. Issue [#39](https://github.com/alvyntech/focusfoxfun/issues/39).

**Situação em 31/12/2026: nada foi feito.** Não há conta, projeto no EAS, build nem família convidada. Os comandos abaixo não foram executados. As regras das lojas foram lidas nas páginas oficiais nesse dia e mudam: abra o link antes de cada etapa.

| Documento | Para quem |
|---|---|
| Este | Quem prepara as contas e envia as versões |
| [Instalar o FocusFoxFun](instalar.pt-BR.md) e [Install FocusFoxFun](install.en-CA.md) | As famílias |
| [Relatos de erro](relatos-de-erro.md) | Quem recebe as mensagens |

**Este repositório é público.** Senhas, chaves, contratos, contatos das famílias e links de convite ficam fora dele.

## O que falta antes do primeiro build

O build do piloto para sozinho enquanto as duas primeiras linhas não estiverem prontas.

| O quê | Por quê | Issue |
|---|---|---|
| Conteúdo revisado, com 6 brincadeiras e 5 microaulas ou mais | O pacote do piloto não aceita rascunho. `npm run conteudo -- piloto` lista o que falta | [#37](https://github.com/alvyntech/focusfoxfun/issues/37) |
| Um endereço de e-mail só do piloto | É para lá que vai a mensagem semanal. **Ele ainda não existe** | [#49](https://github.com/alvyntech/focusfoxfun/issues/49) |
| Nome e identificador decididos | O identificador não muda depois do primeiro envio. Trocar depois separaria as famílias do diário | [#11](https://github.com/alvyntech/focusfoxfun/issues/11) |
| Política, termo e respostas do advogado | As dúvidas D1, D2, D7, D8 e D9 são para antes do piloto | [#40](https://github.com/alvyntech/focusfoxfun/issues/40) |

## Testar com a equipe antes do piloto

O perfil `equipe` não espera a revisão do conteúdo. Ele serve para a [#93](https://github.com/alvyntech/focusfoxfun/issues/93), e **só para testadores internos do TestFlight**: os textos são rascunhos e nenhuma família deve recebê-los.

```bash
npx eas-cli@latest login
FOCUSFOXFUN_PACOTE=desenvolvimento npx eas-cli@latest build --profile equipe --platform ios --auto-submit
```

O EAS lê o Metro nesta máquina sem aplicar o `env` do perfil. Sem `FOCUSFOXFUN_PACOTE` na linha de comando, a trava de conteúdo barra o build antes do envio.

Na primeira vez, o EAS cria o projeto e pede a conta da Apple para gerar a assinatura. Diga não à chave de notificações push. Depois do envio, responda sobre criptografia no App Store Connect e ponha o build em um grupo **interno**.

## 1. Contas

Prefira conta de organização nas duas lojas. No Google, uma conta pessoal criada depois de 13/11/2023 só publica depois de um [teste fechado com ao menos 12 pessoas inscritas por 14 dias seguidos](https://support.google.com/googleplay/android-developer/answer/14151465). O teste interno não conta para isso.

- [ ] Ver se a empresa tem número D-U-N-S. As duas lojas pedem para organizações. É de graça e [pode levar até 30 dias](https://support.google.com/googleplay/android-developer/answer/13628312)
- [ ] Apple: [inscrição como organização](https://developer.apple.com/support/enrollment/), US$ 99 por ano. Pede site público e e-mail no domínio da empresa, e a loja mostra a razão social
- [ ] Google: conta de organização no Play Console, com taxa única. A ficha mostra nome legal, endereço, e-mail e telefone
- [ ] Expo: uma conta da organização, e não de uma pessoa
- [ ] Verificação em duas etapas em todas, e o menor papel que resolve para cada pessoa

## 2. Identificador

É `com.alvyntech.focusfoxfun`, no `app.json`, escolhido em 31/12/2026. O piloto e a v1.0 usam o mesmo ([Q31](../drafts/perguntas-v1.md)): é isso que faz a atualização manter o diário.

- [ ] Confirmar o identificador nos dois sistemas, depois da #11
- [ ] Criar o app no App Store Connect e no Play Console com ele

## 3. Projeto no EAS

```bash
npx eas-cli@latest login
npx eas-cli@latest init    # grava o projectId no app.json: faça o commit
```

O `eas.json` já tem os perfis:

| Perfil | Pacote | Para quê | Ambiente no EAS |
|---|---|---|---|
| `desenvolvimento` | Aceita rascunho | A equipe, com o servidor do Expo | `development` |
| `equipe` | Aceita rascunho | TestFlight, só para testadores internos | `development` |
| `piloto` | Só conteúdo revisado, com a mensagem semanal | TestFlight e teste do Google Play | `preview` |
| `publico` | Só conteúdo revisado, sem notificação | A loja, na v1.0 | `production` |

Não há perfil padrão: diga sempre `--profile`.

O endereço do piloto fica no ambiente `preview` do EAS. Ele vai dentro do app e não é segredo, mas não precisa estar no repositório:

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_EMAIL_DO_PILOTO --value "<endereço do piloto>" \
  --environment preview --visibility plaintext
```

Veja a [documentação das variáveis](https://docs.expo.dev/eas/environment-variables/manage/).

## 4. Assinatura

O EAS cria e guarda as credenciais no primeiro build ([documentação](https://docs.expo.dev/app-signing/managed-credentials/)). Quem roda precisa entrar com uma conta do Apple Developer Program.

- **Se o EAS oferecer uma chave de notificações push, diga não.** O aviso do piloto é local ([ADR 0002](../adr/0002-notificacao-local-sem-fcm.md)). Pelo mesmo motivo, não configure FCM nem `google-services.json`.
- No Google Play, aceite a [assinatura do app pelo Google](https://support.google.com/googleplay/android-developer/answer/9842756). O EAS guarda só a chave de envio, que o Google pode trocar se ela se perder.
- [ ] Baixar uma cópia da chave de envio com `npx eas-cli@latest credentials` e guardar no cofre de senhas da empresa
- Nunca ponha uma chave ou um certificado no repositório.

## 5. O build

```bash
npm run conteudo -- piloto
npm run check
npx eas-cli@latest build --profile piloto --platform all
```

O número da versão sobe sozinho.

- [ ] Instalar primeiro nos aparelhos da equipe e passar pela [lista abaixo](#conferir-em-aparelho)
- [ ] Anotar o commit de cada versão enviada

## 6. TestFlight

O TestFlight aceita [até 100 pessoas da equipe e 10.000 de fora](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/). As famílias entram como pessoas de fora.

```bash
npx eas-cli@latest submit --profile piloto --platform ios
```

- [ ] Responder sobre [criptografia](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/). O app usa AES-256 no banco (SQLCipher) e na cópia com senha (OpenSSL), além do que vem no sistema. Confirme a resposta com o advogado
- [ ] Preencher a descrição do teste e o e-mail para comentários
- [ ] Criar um grupo interno e testar com a equipe
- [ ] Criar um grupo externo e enviar para a revisão da Apple. A primeira versão do grupo passa por ela
- [ ] Criar um [link público](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) com limite de vagas. Por ele, a Apple não nos mostra o nome nem o e-mail de quem entra. Quem tem o link pode repassar: feche quando todas as famílias tiverem entrado
- [ ] Desligar no grupo o envio de capturas de tela, se a opção aparecer. Uma captura pode mostrar o diário

**Cada versão para de abrir 90 dias depois do envio.** O piloto dura quatro semanas, mas a família pode continuar usando. Envie outra antes, até a v1.0 sair, ou ela fica sem acesso ao diário.

## 7. Teste do Google Play

| | Teste interno | Teste fechado |
|---|---|---|
| Pessoas | [Até 100](https://support.google.com/googleplay/android-developer/answer/9845334) | Até 2.000 por lista |
| Chega em | Minutos | Horas ou mais, na primeira vez |
| Seção de segurança dos dados | Dispensada | Obrigatória |
| Conta para a regra das 12 pessoas | Não | Sim |

**Proposta:** teste interno para a equipe e, com conta de organização, também para as 10 a 15 famílias. Com conta pessoal, use o teste fechado para as famílias, porque ele conta para a regra das 12 pessoas.

- [ ] Baixar o `.aab` do EAS e subir pelo Play Console, no teste interno. Assim não é preciso criar uma chave de serviço do Google
- [ ] Criar uma lista com o e-mail da conta Google de cada família. Aqui o nosso lado vê o e-mail, e o termo precisa dizer isso
- [ ] Preencher a [declaração de apps de saúde](https://support.google.com/googleplay/android-developer/answer/14738291) e a ficha, se for para o teste fechado ([#45](https://github.com/alvyntech/focusfoxfun/issues/45))
- [ ] Copiar o link de participação

Para as próximas versões, dá para criar a chave de serviço e usar `npx eas-cli@latest submit --profile piloto --platform android`. O perfil envia um rascunho para o teste interno, e uma pessoa libera no Play Console.

## Conferir em aparelho

Nenhum destes itens foi testado. Faça em um iPhone e em um Android, com dados fictícios.

- [ ] O app instala e abre. No Android, preste atenção a isto no primeiro build: ele sai sem o Firebase que o `expo-notifications` declara ([ADR 0002](../adr/0002-notificacao-local-sem-fcm.md))
- [ ] Ligar o lembrete em **Ajustes** mostra a pergunta do sistema. Recusar não muda o resto do app
- [ ] O aviso chega com a tela bloqueada e diz só “FocusFoxFun: como foi a semana?”. Para não esperar seis dias, adiante o relógio de um aparelho de teste
- [ ] Tocar nele, com o app aberto e fechado, abre a mensagem, e o botão abre o programa de e-mail com o texto
- [ ] No Android, o aviso continua marcado depois de reiniciar
- [ ] **Apagar tudo** cancela o aviso
- [ ] Atualizar da versão anterior mantém o diário

## Ensaio com alguém de fora

É o critério de aceite da #39. Só marque com uma pessoa de verdade, que não seja da equipe.

- [ ] Mandar só o link e a página de instruções, para uma pessoa com iPhone e outra com Android
- [ ] Não ajudar. Anotar onde ela parou e o que a tela dizia
- [ ] Corrigir as instruções e repetir com outra pessoa, se alguém travou

## Depois do piloto

A v1.0 sai com o perfil `publico` e o mesmo identificador. Peça às famílias que atualizem por cima, sem desinstalar. Quem ainda tiver um aviso marcado pode recebê-lo por até quatro semanas: isso não foi testado.
