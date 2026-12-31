# Textos

Os textos da interface, uma pasta por idioma e um arquivo por funcionalidade. As brincadeiras e microaulas ficam em [`src/conteudo/`](../conteudo/README.md).

| Pasta | Situação |
|---|---|
| `pt-BR/` | No app. Define as chaves |
| `en-CA/` | No app |
| `fr-CA/` | Preparado e fora do app. Falta a revisão nativa, e `index.ts` não o importa |

## Na tela

```tsx
const { diario, comum } = useTextos()

return <Botao rotulo={comum.guardar} aoTocar={guardar} />
```

| Para quê | Use |
|---|---|
| Textos da interface | `useTextos()`, de `src/features/idioma/useTextos.ts` |
| Saber ou trocar o idioma | `useIdioma()`, da mesma pasta |
| Brincadeiras e microaulas | `useBrincadeiras(faixa)` e `useMicroaulas(faixa)`, em `useConteudo.ts` |
| O resumo para a consulta | `IDIOMAS[idiomaDoDocumento(ajustes, idioma)]`, com a função de `src/domain/idioma.ts` |

Leia os textos dentro do componente. Guardados no estado ou em uma constante fora dele, eles não mudam com o idioma. Do conteúdo, guarde só o `id`.

## Três escolhas separadas

- **Idioma do app:** nas preferências do aparelho. Até o adulto escolher, vale o primeiro idioma do aparelho que o app tem, ou en-CA.
- **Idioma do documento:** nos ajustes, no banco. Segue o do app até o adulto escolher outro.
- **Região:** nos ajustes, no banco. Só muda os contatos de ajuda.

Trocar uma não muda as outras. O que a família escreveu nunca é traduzido.

## Acrescentar textos

Cada funcionalidade mexe só no próprio arquivo, para que trabalhos em paralelo não se cruzem. Os arquivos das telas previstas já existem, com os textos do protótipo. Alguns ainda não são usados: ajuste ou tire o que não servir quando fizer a tela.

1. Escreva em `pt-BR/<funcionalidade>.ts`, `en-CA/` e `fr-CA/`. Faltando uma chave, o projeto não compila.
2. Só para um arquivo novo: use o nome do arquivo no `export` e acrescente a linha, em ordem alfabética, no `index.ts` das três pastas.
3. Rode `npm run check`.

- `comum.ts` tem as palavras que várias telas repetem, como Salvar e Cancelar. Para mudar uma, veja quem usa.
- Texto com número ou nome é uma função, com o plural dentro: `dias: (n: number) => (n === 1 ? '1 dia' : n + ' dias')`.
- `emBreve` é o aviso das telas provisórias. Tire a chave dos três idiomas quando a tela ficar pronta.
- As palavras são as do [glossário](../../docs/GLOSSARY.md).

Os textos que só o piloto usa ficam em `piloto/`, um arquivo por idioma, fora de `Textos`. Assim eles não vão no pacote público.

## O que é conferido

- `textos.test.ts` acusa chave que falta, texto vazio, texto igual ao português e valor esquecido no meio de uma frase, nos três idiomas. Se um texto for mesmo igual, como “Menu”, inclua-o em `IGUAIS_DE_PROPOSITO`.
- O lint barra texto escrito direto em uma tela. A exceção é a tela interna de componentes.

## Liberar o francês

1. Peça a revisão nativa de `fr-CA/` e do conteúdo em francês.
2. Acrescente `fr-CA` a `IDIOMAS_LIBERADOS`, em `src/domain/conteudo.ts`. O TypeScript aponta o que falta em `src/locales/index.ts` e em `src/conteudo/index.ts`.
3. Inclua `fr-CA` em `supportedLocales`, no `app.json`, e atualize o teste que hoje exige que ele fique de fora.
