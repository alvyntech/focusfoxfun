# Comparar as três telas iniciais

Protocolo da [#9](https://github.com/alvyntech/focusfoxfun/issues/9), usado na parte 3 do [roteiro das famílias](roteiro-familias.md#3-o-que-você-faria-hoje-15-minutos). **Situação em 31/12/2026:** proposto, ainda não aplicado. Os limites numéricos abaixo são escolha nossa. Se mudarem, mude antes da primeira conversa, nunca depois de ver resultados.

A pergunta vem do [RF02](../prd-focusfoxfun.md#requisitos-e-critérios-de-aceite): em qual tela mais adultos completam a primeira ação sem ajuda?

| Tela | Abre com |
|---|---|
| A | Brincadeiras |
| B | Microaula |
| C | Diário |

**Abaixo de 2 anos, A e B são a mesma tela no protótipo**, porque Juntos não aparece. Nessa faixa, compare só B e C e conte a tela uma vez, como B.

## Rodízio

Siga a ordem da lista. Se alguém faltar, a próxima pessoa da mesma faixa e do mesmo idioma ocupa a vaga.

| Vaga | Faixa | Idioma | Ordem |
|---|---|---|---|
| 1 | Abaixo de 2 | pt-BR | B, C |
| 2 | Abaixo de 2 | en-CA | C, B |
| 3 | 2 a 3 | pt-BR | A, B, C |
| 4 | 2 a 3 | en-CA | B, C, A |
| 5 | 2 a 3 | pt-BR | C, A, B |
| 6 | 4 a 5 | en-CA | C, B, A |
| 7 | 4 a 5 | pt-BR | A, C, B |
| 8 | 4 a 5 | en-CA | B, A, C |
| 9, se houver | Abaixo de 2 | pt-BR | C, B |
| 10, se houver | Abaixo de 2 | en-CA | B, C |

Nas vagas 3 a 8, cada tela aparece duas vezes em cada posição. Com 8 ou 10 famílias, os idiomas ficam pela metade.

## Como aplicar

Para cada tela, antes de entregar o aparelho:

1. Abra [`onboarding.html`](../prototype/onboarding.html) com `?variant=A`, `?variant=B` ou `?variant=C` no fim do endereço. Isso começa sem dados.
2. Escolha o idioma e a faixa, com o apelido vazio, e chegue à tela inicial.
3. Feche no **X** a barra com as letras A, B e C. A pessoa não deve ver as opções.
4. Diga sempre a mesma frase e marque o tempo:

> **pt-BR:** O que você faria hoje? Pode fazer.
>
> **en-CA:** What would you do today? Go ahead and do it.

Não diga o nome da tela nem o que ela destaca. Entre uma tela e outra, diga só: “Agora outra versão. Imagine que é outro dia.” / “Now another version. Imagine it’s a different day.”

## Primeira ação sem ajuda

A **primeira ação** é a primeira das três abaixo que a pessoa leva até o fim, seja ou não a destacada na tela:

| Ação | Completa quando |
|---|---|
| Microaula | Lê os três passos e toca em **Só li** ou **Vou tentar hoje** |
| Diário | Salva um registro inventado e vê “Registro guardado” |
| Juntos | Passa uma brincadeira por **Próxima brincadeira** e encerra a sessão. O adulto faz sozinho, sem a criança |

É **sem ajuda** quando acontece em até 5 minutos e quem conduz só repete a frase inicial. Qualquer dica, gesto, explicação ou confirmação (“isso mesmo”) conta como ajuda.

- Se a pessoa travar por 30 segundos ou pedir ajuda, repita a frase uma vez. Se continuar travada, ajude e anote **com ajuda**.
- Olhar outras partes antes de começar ou trocar de ação no meio não é erro. Anote a troca.
- Se ela disser que não faria nada, anote **não completou** e o motivo.
- Falha do protótipo ou da chamada é **sem resultado**. Não entra na conta.

## Folha de anotação

Uma por família, guardada no lugar privado. S = sem ajuda, A = com ajuda, N = não completou, X = sem resultado.

| Código: | Vaga: | Faixa: | Idioma: |
|---|---|---|---|

| Posição | Tela | Primeira ação | S, A, N ou X | Tempo | Onde parou ou o que disse |
|---|---|---|---|---|---|
| 1ª | | | | | |
| 2ª | | | | | |
| 3ª | | | | | |

No fim, pergunte: “Qual das versões combina mais com o seu dia? Por quê?” / “Which version fits your day best? Why?”. A preferência ajuda a entender, mas não decide.

## Regra de decisão

Para cada tela e faixa, conte **S** sobre o total de resultados válidos e escreva “2 de 3”, não uma porcentagem. Mostre à parte quem viu cada tela primeiro, porque nas seguintes a pessoa já conhece o app.

**1. A amostra basta?** São precisos ao menos 8 famílias com todos os resultados válidos, sendo 2 abaixo de 2 anos, 3 de 2 a 3 e 3 de 4 a 5. Se faltar, a amostra é insuficiente: **fica a B**.

**2. Outra tela ganha da B?** Compare só entre as mesmas pessoas: C com B em todas as faixas, A com B a partir de 2 anos. A outra tela ganha se cumprir as duas condições:

- tem pelo menos 2 pessoas a mais em **S** do que a B, no total;
- não fica abaixo da B em nenhuma faixa.

**3. Desempate.** Se nenhuma ganhar, **fica a B**. Se A e C ganharem, compare as duas entre quem viu as três telas: vence a que tiver pelo menos 2 pessoas a mais em **S**. Se nenhuma tiver, **fica a B**.

A B é o desempate porque serve às três faixas e não começa chamando a criança para a tela. Se a A vencer, a faixa abaixo de 2 anos continua com a B.

Com 8 a 10 famílias, o resultado orienta uma escolha de design, mas não prova que uma tela é melhor. Escreva isso junto com a decisão.
