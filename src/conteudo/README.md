# Conteúdo

As 12 brincadeiras e as 10 microaulas, um arquivo por tipo e idioma. Vieram do protótipo.

**Situação em 31/12/2026: tudo é rascunho.** Nenhum item tem aprovação.

As telas usam `listarBrincadeiras(faixa, idioma)` e `listarMicroaulas(faixa, idioma)`, de `index.ts`. Só pt-BR e en-CA entram no app. O francês está nos arquivos, e o `index.ts` não o importa.

## Um item

| Campo | O que é |
|---|---|
| `id` | Texto fixo, igual em todos os idiomas. O banco pode guardá-lo: não mude nem reaproveite |
| `versao` | Número inteiro, por idioma. Aumente a cada mudança de texto |
| `arte` | O desenho, da lista em `src/domain/conteudo.ts` |
| `faixas` | `abaixo_de_2`, `2_a_3` e `4_a_5`. Brincadeiras não aceitam a primeira |
| `titulo`, `paraOAdulto`, `convite`, `ideiaParaDepois` | Textos da brincadeira |
| `palavrasDoQuadro` | As palavras que a brincadeira mostra ou o leitor de tela diz a cada toque, na ordem das cenas. O mesmo número em todos os idiomas |
| `titulo`, `passos`, `ideia` | Textos da microaula, sempre com três passos |
| `revisoes` | `profissional` e `pessoaAutista`: `null` ou uma aprovação |

O protótipo não dizia a faixa das microaulas. Elas estão nas três, como no PRD, e a revisão precisa confirmar.

A ordem dos itens, as faixas e as artes são iguais nos três idiomas. Um campo que não está na tabela é recusado, porque ficaria fora da revisão.

Uma brincadeira nova pede também uma interação, em `src/features/juntos/brincadeiras/Brincar.tsx`. As palavras do quadro vêm de `palavrasDoQuadro` e entram na impressão digital: mudar uma reabre a revisão. O desenho e o movimento não entram, e uma mudança neles precisa ser mostrada a quem revisou.

## Revisar

`npm run conteudo:dossie` refaz o [dossiê](../../docs/conteudo/dossie.md) com todos os itens em pt-BR e en-CA lado a lado. Um teste acusa um dossiê velho. As notas de cada item ficam em `scripts/conteudo/notas-da-revisao.ts`.

## Aprovar

1. Mostre à pessoa o texto final e a impressão digital dele:

   ```bash
   npm run conteudo:impressao -- uma-torre-a-dois pt-BR
   ```

2. Depois da resposta por escrito, preencha a revisão com a impressão digital **que a pessoa aprovou**:

   ```json
   "profissional": { "por": "P1", "data": "AAAA-MM-DD", "impressao": "..." }
   ```

`por` é um código, e as duas revisões precisam ser de pessoas diferentes. O repositório é público: o nome só entra se a pessoa autorizar. Nunca preencha antes da resposta, nem para o build passar.

Qualquer mudança em um campo do item, menos nas revisões, faz a impressão digital deixar de bater. O item volta a ser rascunho naquele idioma. Volte as duas revisões para `null` e peça de novo.

## Retirar

Apague o item dos três idiomas. O texto continua no histórico do Git. Os pacotes do piloto e público precisam de ao menos 6 brincadeiras e 5 microaulas. Cada faixa que tem Juntos precisa de ao menos 3 brincadeiras, e toda faixa, de ao menos 1 microaula. Isso vale também ao mudar o campo `faixas`.

## Pacotes

`npm run conteudo -- piloto` lista o que falta, sem gerar nada. O build faz a mesma conferência e para se algo faltar ([ADR 0008](../../docs/adr/0008-trava-de-conteudo.md)).

| Perfil no `eas.json`, e nome do pacote | O que aceita |
|---|---|
| `desenvolvimento` | Aceita rascunho |
| `equipe`, com o pacote `desenvolvimento` | O mesmo, para testadores internos do TestFlight |
| `piloto` | Só itens revisados |
| `publico` | Só itens revisados |

## Artes do protótipo

O nome aqui e o de `docs/prototype/src/arte.js`: `bolhas` (bubbles), `blocos` (blocks), `flor` (bloom), `bola` (ball), `raposa` (fox), `tambor` (rhythm), `livro` (book), `sol` (joy), `planta` (plant), `pipa` (kite), `musica` (music), `refeicao` (meal) e `chuva` (rain).
