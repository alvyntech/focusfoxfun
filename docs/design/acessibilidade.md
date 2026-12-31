# Conferir o app em aparelhos: leitor de tela, 2 cm e letra grande

Roteiro da [#36](https://github.com/alvyntech/focusfoxfun/issues/36), para quem tem um iPhone ou um Android com o app instalado. Cobre os [dois caminhos do PRD](../prd-focusfoxfun.md#dois-caminhos-para-testar) e o RF08.

> **Situação em 31/12/2026: ninguém percorreu este roteiro.** Não houve aparelho nem simulador. O que está em [Conferido no código](#conferido-no-código) veio de leitura e de testes automáticos, que não provam o que o leitor diz nem quanto um alvo mede.

Use só dados fictícios. Se já houver um diário no aparelho, guarde uma cópia antes.

## Antes de começar

| | iPhone | Android |
|---|---|---|
| Leitor de tela | Ajustes › Acessibilidade › VoiceOver | Configurações › Acessibilidade › TalkBack |
| Próximo item | Deslizar para a direita | Deslizar para a direita |
| Ativar | Dois toques | Dois toques |
| Voltar | Um Z com dois dedos | Deslizar para baixo e para a esquerda |
| Maior letra | Ajustes › Acessibilidade › Tela e Tamanho do Texto › Texto Maior, com os tamanhos maiores ligados | Configurações › Tela › Tamanho da fonte |

- Ponha o aparelho no mesmo idioma do app. Faça ao menos uma vez em pt-BR e uma em en-CA.
- Comece com o app sem dados. Para voltar a esse ponto, use **Apagar tudo**.
- Faça os caminhos sem olhar a tela, com a cortina de tela ligada. **O caminho passa se terminar sem ajuda visual.**
- Os nomes dos menus mudam um pouco entre versões do sistema.

## Caminho 1: adulto com bebê

| # | O que fazer | O que precisa acontecer | VoiceOver | TalkBack |
|---|---|---|---|---|
| 1 | Abrir o app | “Passo 1 de 3” e o título são lidos. Os desenhos são pulados | | |
| 2 | **Começar**, e **Continuar** sem escolher a faixa | O erro é lido | | |
| 3 | Escolher **Menos de 2 anos** e continuar | O leitor diz que a opção está marcada. O aviso de que só o adulto usa o app vem logo depois da lista | | |
| 4 | **Abrir o app** | O Início abre. A barra tem quatro abas, sem Juntos | | |
| 5 | Percorrer o Início inteiro | Nada chama a criança para a tela | | |
| 6 | **Ler a microaula** e passar os três passos | Cada passo é lido ao trocar | | |
| 7 | **Só li** | A tela fecha, e o foco volta a um lugar que faz sentido | | |
| 8 | No Início, **Momento bom**, escrever uma frase e **Salvar** | O campo diz “Observação” e o que foi escrito. “Registro salvo.” é lido no Diário | | |
| 9 | Em Resumo, escrever uma pergunta e **Adicionar** | “Pergunta adicionada.” é lido | | |
| 10 | Percorrer a prévia | O leitor lê o cabeçalho, cada seção e o rodapé, e não linha por linha. A pergunta e o registro estão lá | | |

## Caminho 2: adulto e criança de 3 anos

Em **Ajustes › Mudar perfil**, escolha **2 a 3 anos**, ou comece de novo.

| # | O que fazer | O que precisa acontecer | VoiceOver | TalkBack |
|---|---|---|---|---|
| 1 | Abrir Juntos | As três propostas são lidas na ordem | | |
| 2 | **Outra combinação** | Os três títulos novos são lidos | | |
| 3 | Desmarcar uma e escolher **Uma torre a dois** | Dá para saber o que está marcado e em que posição | | |
| 4 | Tentar marcar uma quarta | “Já são três…” é lido | | |
| 5 | **Começar agora** | A etapa e o convite são lidos. Não há abas nem diário | | |
| 6 | Tocar no quadro | O leitor diz a cena nova, como “Um bloco” | | |
| 7 | **Fazer uma pausa**, **Retomar** | O diálogo prende o foco. Ao fechar, ele volta à sessão | | |
| 8 | **Próxima brincadeira**, depois **Pular brincadeira** | Cada etapa nova é lida | | |
| 9 | **Encerrar a sessão** | “Agora, longe da tela” é lido. A única saída é o início | | |
| 10 | No Diário, filtrar por um tema vazio | O filtro se distingue do botão que cria um registro. “Nenhum registro por aqui.” é lido | | |
| 11 | Abrir um registro, **Apagar registro** e cancelar | A pergunta é lida, e nada some | | |
| 12 | Em Resumo, trocar o idioma do resumo | A prévia muda de idioma, e as palavras da família não | | |
| 13 | **Ver o texto completo** e **Copiar o texto** | “Texto copiado” é lido | | |

## Ordem de foco esperada

Vem da ordem dos elementos no código. Marque onde o aparelho fizer diferente.

| Tela | Ordem |
|---|---|
| Abas | Abrir menu, FocusFoxFun, título, conteúdo, barra de abas |
| Telas por cima das abas | Voltar, título, conteúdo, botão preso embaixo, se houver |
| Diálogo | Título, Fechar, conteúdo. O que está atrás fica fora |
| Sessão | Etapa, Fazer uma pausa, Encerrar a sessão, convite, quadro, texto para o adulto, Pular, Próxima |
| Sessão com letra grande | Fazer uma pausa, Encerrar a sessão, etapa, convite, quadro, texto para o adulto, Próxima, Pular |
| Novo registro | Voltar, título, tema, data, hora, detalhes, observação, Salvar |

## Alvos da criança: 2 cm com a régua

O código pede 132 pontos de lado. A conta dá 2 cm em todas as telas que olhamos, mas a densidade que o Android informa é aproximada. Só a régua responde.

1. Desligue o zoom de tela. Deixe o **tamanho da exibição** no padrão e anote. Depois repita no menor tamanho, que encolhe tudo.
2. Em um build de desenvolvimento, abra `focusfoxfun://componentes`. O quadrado **Alvo da criança** tem o tamanho mínimo exato.
3. Meça a largura e a altura com uma régua rígida encostada na tela. Em milímetros, sem arredondar para cima. O brilho alto ajuda.
4. Em **Bolhas no ar** e em **Bola ou livro?**, os alvos podem ser maiores que o desenho. Toque a 2 cm de distância, na horizontal e na vertical, e confira se os dois pontos respondem.
5. Nas outras brincadeiras, o alvo é o quadro inteiro. Confira se um toque longe do desenho também responde.

**Passa se todo lado tiver 20 mm ou mais.** Escolha aparelhos de tamanhos diferentes: um iPhone pequeno, um grande, um Android pequeno, um grande e, se der, um tablet.

| Aparelho e sistema | Tamanho da exibição | Quadrado: largura × altura (mm) | Bolha: responde a 20 mm? | Bola ou livro: responde a 20 mm? | Quem mediu e quando |
|---|---|---|---|---|---|
| | padrão | | | | |
| | menor | | | | |
| | padrão | | | | |
| | menor | | | | |
| | padrão | | | | |
| | menor | | | | |

Se algum ficar abaixo, aumente `ALVO_INFANTIL`, em [`tokens.ts`](../../src/design-system/tokens.ts). Dois alvos lado a lado precisam continuar cabendo em 320 pontos: um teste confere.

## Letra grande, contraste e movimento

Repita os dois caminhos sem o leitor, com a maior letra do aparelho e com **Texto maior** ligado no app. Em pé e deitado, no claro e no escuro.

- Nenhum texto some nem termina no meio. Uma palavra muito longa pode ir para a linha de baixo.
- Dá para chegar a todos os botões, também com o teclado aberto.
- As abas, **Fazer uma pausa** e **Pular** continuam ao alcance.
- A folha da prévia é pequena de propósito. **Ampliar** e **Ver o texto completo** resolvem.
- Em tons de cinza, continua dando para saber qual aba está aberta, o que está marcado e onde há erro.
- Com movimento reduzido no aparelho, as brincadeiras respondem ao toque sem animar.

Já sabemos, pela conta de layout nos testes: com letra de 3x em 320 pontos, algumas palavras longas se partem na sessão; com 2x e **Texto maior** juntos, “Communication” se parte em uma ficha, em inglês.

## Dúvidas que só o aparelho responde

- **Primeira leitura:** ao abrir uma tela, o que é lido antes, o título ou **Voltar**? Nas microaulas e nas boas-vindas, para onde vai o foco quando o passo troca?
- **Avisos no Android:** o TalkBack lê uma mensagem que já nasce escrita, como “Registro salvo.” ou um erro?
- **Erro repetido:** tocar de novo em **Continuar** ou **Salvar** com o mesmo erro na tela fica em silêncio. Isso confunde?
- **Idioma da voz:** com o app em português e o aparelho em inglês, a voz pronuncia o português de um jeito que dá para entender? E o resumo em inglês com o app em português?
- **Volta do seletor de arquivos:** ao escolher uma cópia, o leitor diz que agora falta a senha?
- **Listas no Android:** o nome do grupo de opções é lido uma vez, e não duas?
- **Quadro da brincadeira:** a cena nova é lida depois de cada toque, ou é preciso sair e voltar?
- **Calendário e relógio:** dá para escolher sem ver?
- **Gesto de voltar do VoiceOver:** o Z fecha diálogos e telas, e na sessão abre a pausa?

## Conferido no código

Leitura de todas as telas e [`tests/leitor-de-tela.test.tsx`](../../tests/leitor-de-tela.test.tsx), que abre 29 telas e estados, inclusive diálogos. O teste confere, nos dois sistemas ou nos dois temas:

- todo botão tem nome, papel e pelo menos 48 pontos de altura, e o nome contém o texto visível;
- todo campo tem nome;
- não há dois botões com o mesmo nome na mesma tela;
- toda tela tem um título marcado como título;
- todo texto tem contraste de 4,5:1, solto ou pressionado.

O que estava errado e foi corrigido:

| O que era | O que mudou |
|---|---|
| No Diário, o filtro “Sono” e o botão que cria um registro de Sono tinham o mesmo nome | O nome da ficha traz o grupo: “Sono, Filtrar por tema”. Vale também para os detalhes do registro |
| **Outra combinação** trocava as três brincadeiras em silêncio | Os três títulos são anunciados |
| Adicionar ou editar uma pergunta não dizia que deu certo | “Pergunta adicionada.” e “Pergunta atualizada.”, por escrito e para o leitor |
| Um filtro sem registros não dizia que a lista ficou vazia | É anunciado |
| No Android, o fim da sessão não era anunciado | O título está em uma região viva |
| Uma senha recusada deixava o foco no botão, longe do campo | O foco vai para o campo que precisa mudar |
| No iPhone, escolher o arquivo de uma cópia trocava a tela em silêncio | O leitor diz que agora falta a senha |

O contraste das ilustrações não foi medido. Elas são decorativas, e a legenda de cada cena diz o mesmo.

## Anotar o resultado

Comente na [#36](https://github.com/alvyntech/focusfoxfun/issues/36) o aparelho, a versão do sistema e a do app, o passo que travou e o que o leitor disse. Sem gravação nem captura com dados de uma criança. Preencha as tabelas em um pull request só com o que foi feito de verdade.
