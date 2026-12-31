# A notificação do piloto é local, sem Firebase

No piloto, uma notificação semanal lembra o adulto de contar como foi o uso. Consideramos o Firebase Cloud Messaging (FCM), mas o dia e a hora são previsíveis, e o próprio aparelho pode agendá-la com `expo-notifications`. Decidimos pela notificação local, para o app continuar sem servidor e sem enviar dados a terceiros.

**Opção considerada**

- FCM: permitiria avisos não previstos. Mas cria um [identificador de instalação](https://firebase.google.com/support/privacy) no Google, coleta dados do aparelho que [precisam ser declarados](https://firebase.google.com/docs/ios/app-store-data-collection) e não resolve a volta da resposta, que pediria um servidor ou outro canal.

**Consequências**

- A resposta sai em um e-mail que o adulto edita e envia, se quiser. O app não a guarda.
- Não dá para mudar ou cancelar o aviso à distância, só com uma atualização do app.
- A notificação existe só no piloto. A versão pública não a leva.
