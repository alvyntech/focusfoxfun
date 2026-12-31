# A notificação do piloto é local, sem Firebase

No piloto, uma notificação semanal lembra o adulto de contar como foi o uso. Consideramos o Firebase Cloud Messaging (FCM), mas o dia e a hora são previsíveis, e o próprio aparelho pode agendá-la com `expo-notifications`. Decidimos pela notificação local, para o app continuar sem servidor e sem enviar dados a terceiros.

**Opção considerada**

- FCM: permitiria avisos não previstos. Mas cria um [identificador de instalação](https://firebase.google.com/support/privacy) no Google, coleta dados do aparelho que [precisam ser declarados](https://firebase.google.com/docs/ios/app-store-data-collection) e não resolve a volta da resposta, que pediria um servidor ou outro canal.

**Consequências**

- A resposta sai em um e-mail que o adulto edita e envia, se quiser. O app não a guarda.
- Não dá para mudar ou cancelar o aviso à distância, só com uma atualização do app.
- A notificação existe só no piloto. A versão pública não a leva.

**Como fica no código**

- Os avisos são quatro, um a cada sete dias, às 19 h, e não uma repetição sem fim. O piloto dura quatro semanas, e no iPhone um aviso já marcado pode sobreviver à atualização para a versão pública, que não teria como cancelá-lo.
- Quem guarda se o lembrete está ligado é a lista de avisos do sistema. O app não guarda nada, e “Apagar tudo” cancela a lista ([ADR 0010](0010-apagar-tudo-com-marca.md)).
- O que é só do piloto termina em `.piloto.ts` ou `.piloto.tsx`. O Metro só lê esses arquivos com `FOCUSFOXFUN_PACOTE=piloto`, e a rota `app/mensagem-da-semana.tsx` também some dos outros pacotes. Neles, `plugins/lembrete-do-piloto.js` tira a biblioteca da compilação, e com ela as permissões.
- O endereço que recebe a mensagem vem de `EXPO_PUBLIC_EMAIL_DO_PILOTO`. O pacote do piloto não sai sem ele. **Ele ainda não existe.**

**O Firebase que vem na biblioteca**

O `expo-notifications` 58 declara `firebase-messaging` no Android, mesmo para quem só usa avisos locais. Sem um `google-services.json` ele não inicia, mas traria permissões, serviços e código do Google. O plugin o tira do build:

- exclui o grupo `com.google.firebase` das dependências do app;
- remove do manifesto o serviço que receberia mensagens;
- avisa o R8 de que essas classes faltam de propósito.

Conferimos no código da versão 58.1.12 que as classes do Firebase só são usadas para push. As que ficam no caminho dos avisos locais (`NotificationSerializer` e `DebugLogging`) só as citam em trechos que o app não executa. Um teste acusa se uma versão nova mudar a lista de arquivos. No iPhone, `enableRemoteNotifications: false` deixa de fora a autorização de push, e a biblioteca não usa Firebase. O JavaScript importa só as partes de avisos locais, sem as de token.

**Nada disso foi compilado nem aberto em aparelho.** Antes de convidar famílias, é preciso ver no Android que o build passa, que o app abre e que o aviso chega. Se o app falhar por falta de uma classe do Firebase, a saída é tirar a exclusão: a biblioteca volta inteira, sem `google-services.json`, e isso precisa ser dito na política de privacidade.
