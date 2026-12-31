# O app começa no Expo SDK 58

Em 31/12/2026 a versão estável do Expo é a 58.1.5, com React Native 0.88 e React 19.3, e a 59 ainda está em teste (`next` no npm). Decidimos começar na 58, a mesma do Pitoku ([ADR 0004](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0004-expo-sdk-58.md)). Os dois apps têm quase os mesmos problemas, como banco cifrado, cópia com senha e PDF, e assim uma solução testada em um serve ao outro sem adaptar versões.

**Opção considerada**

- SDK 59: evitaria a próxima atualização, mas é uma versão de teste e pode mudar antes de sair.

**Consequências**

- O aparelho precisa de Android 7 ou iOS 16.4, no mínimo. Para compilar para iPhone é preciso o Xcode 26.4 ou mais novo ([tabela de versões](https://docs.expo.dev/versions/v58.0.0/)).
- Bibliotecas nativas entram com `npx expo install`, que escolhe a versão compatível. `npx expo install --check` e `npx expo-doctor` conferem o conjunto.
- `react-dom`, `react-native-gesture-handler`, `react-native-reanimated` e `react-native-worklets` estão no `package.json` mesmo sem uso direto. O `expo-router` traz os quatro, e sem a versão fixada o npm instala uma que não combina com a 58.
- Atualizar o SDK depois do piloto pede cuidado: o diário das famílias já vai estar dentro do app.
