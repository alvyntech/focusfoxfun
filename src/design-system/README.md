# Componentes visuais

Cores, textos, espaços, raios, ilustrações e os componentes que todas as telas usam. Vêm do [protótipo](../../docs/prototype/README.md). O motivo de não haver biblioteca de estilo está no [ADR 0005](../../docs/adr/0005-estilos-sem-biblioteca.md).

| Arquivo | Para quê |
|---|---|
| `tokens.ts` | Os valores, nos temas claro e escuro, e os tamanhos mínimos de toque |
| `useCores.ts` | As cores do tema atual |
| `useReduzirMovimento.ts` | Diz se o aparelho ou o app pede menos movimento. Toda animação consulta |
| `useLetra.ts` | O tamanho da letra, com o do aparelho e o “Texto maior” do app somados. Use no lugar de `fontScale` |
| `useAnuncioNoIOS.ts` | Faz o VoiceOver ler uma mensagem que surge na tela |
| `Texto` | Todo texto. Escolhe a fonte, o peso e a cor |
| `Icone` | Um ícone do Lucide na cor do tema. Cresce com a letra |
| `Botao`, `BotaoDeIcone` | Ações. O de ícone pede um rótulo para o leitor de tela |
| `Cartao` | Agrupa conteúdo |
| `Campo` | Texto digitado, com ajuda e erro |
| `MensagemDeErro` | Um erro por escrito. O `Campo` já usa |
| `ListaDeOpcoes` | O seletor: uma escolha, ou várias com `varias` |
| `Alternador` | Liga ou desliga na hora |
| `Dialogo` | Conteúdo por cima da tela. Sobe pela borda no celular e fica no meio em tela larga |
| `ilustracoes/Cenario`, `Ceu` | As raposas empinando a pipa, e o céu atrás delas |
| `ilustracoes/Figura` | Os desenhos pequenos, pelo nome do campo `arte` do conteúdo. `pipa` é o símbolo da marca |
| `ilustracoes/Livro` | O livro aberto das microaulas |

- Todo texto passa por `Texto` ou `Campo`, que aplicam o “Texto maior”. Com `useLetra().grande`, ponha um embaixo do outro o que ficaria lado a lado: ao lado de um ícone, a palavra se parte.
- Os textos chegam prontos, por propriedade.
- Use os tokens. Cor ou tamanho escrito direto na tela fica fora dos testes de contraste e de toque.
- Importe cada ícone do próprio arquivo, `lucide-react-native/icons/<nome>`. O pacote inteiro iria para o app.
- As ilustrações são decorativas, e o leitor de tela as ignora. O texto ao lado precisa dizer o mesmo.

## Alvos da criança

O que a criança toca usa `ALVO_INFANTIL` como `minWidth` e `minHeight`. São 132 dp, para dar pelo menos 2 cm. A conta está em `tokens.ts`.

**Falta medir em aparelho** ([#36](https://github.com/alvyntech/focusfoxfun/issues/36)). A densidade que cada fabricante informa é aproximada, e o ajuste “tamanho da exibição” do Android muda o resultado. A tela interna tem um quadrado desse tamanho para conferir com uma régua.

## Tela interna

Mostra cada componente em cada estado. Com o build de desenvolvimento aberto:

```bash
npx uri-scheme open focusfoxfun://componentes --android   # ou: --ios
```

Ela não existe na versão de produção: a rota volta ao início, e o código nem entra no bundle.

Componente novo ou estado novo entra em [`TelaDeComponentes.tsx`](../features/componentes/TelaDeComponentes.tsx). O teste percorre essa tela e confere contraste, toque e letra grande no que estiver nela.
