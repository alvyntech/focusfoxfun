# Componentes próprios, sem biblioteca de estilo

O protótipo já define cores, textos e poucos componentes. Decidimos escrevê-los com o `StyleSheet` do React Native e guardar cores, textos, espaços e raios em [`tokens.ts`](../../src/design-system/tokens.ts). É a mesma escolha do Pitoku ([ADR 0006](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0006-estilos-sem-biblioteca.md)), e assim um componente testado em um app serve ao outro, e atualizar o Expo não depende de uma biblioteca de estilo acompanhar cada versão.

**Opção considerada**

- NativeWind, com ou sem gluestack-ui: o Pitoku testou os dois com o mesmo SDK 58, em 26/12/2026. O bundle ficou maior, e cada combinação tinha um problema de versão ou de suporte. Não repetimos o teste aqui.

**Consequências**

- Papéis, estados e anúncios para o leitor de tela são responsabilidade nossa. Os testes conferem o que dá para ver sem aparelho.
- As ilustrações do protótipo viram componentes de `react-native-svg`, e os ícones vêm do Lucide. Uma mudança no desenho do protótipo não chega sozinha ao app.
- As fontes vão dentro do app pelo plugin do `expo-font`, sem baixar nem esperar carregar.
