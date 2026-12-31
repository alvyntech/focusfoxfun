# FocusFoxFun - Play while you wait

Brincadeiras, microaulas e diário para famílias à espera de uma avaliação infantil.

![FocusFoxFun. Play while you wait. Uma raposa adulta e um filhote empinam uma pipa.](docs/design/og/focusfoxfun-og.png)

FocusFoxFun é um projeto de app para famílias com crianças de 0 a 5 anos que aguardam uma avaliação do desenvolvimento, inclusive de autismo, ou um atendimento. Ele ajuda o adulto a escolher algo simples para fazer hoje e a chegar à próxima consulta com exemplos anotados.

O primeiro mercado é Ontário, no Canadá, com atenção às famílias recém-chegadas: a interface pode ficar em português e o resumo da consulta, em inglês.

**Situação:** o protótipo está pronto, e o app para iOS e Android também: todas as telas da v1 existem e passam pelos testes automatizados. Nada foi ainda aberto em um aparelho de verdade, e nenhum build foi compilado. O catálogo tem 12 brincadeiras e 10 microaulas, mas nenhuma tem a revisão profissional e de pessoa autista que o piloto exige. FocusFoxFun é um nome em teste.

[Protótipo](docs/prototype/README.md) · [PRD](docs/prd-focusfoxfun.md) · [Board](https://github.com/orgs/alvyntech/projects/12) · [Issues](../../issues) · [In English](#in-english) · [En français](#en-français)

![Telas Início, Juntos, Diário e Resumo do protótipo, com dados fictícios](docs/design/media/telas-do-prototipo.png)

## O que o app faz

| Parte | Para quê |
|---|---|
| **Juntos** | Três brincadeiras curtas para o adulto e a criança, a partir de 2 anos. A sessão termina na terceira e sugere algo longe da tela |
| **Microaulas** | Uma ideia por vez, em três passos. Dá para tentar hoje ou só ler |
| **Diário** | Sono, alimentação, banheiro, momentos difíceis e momentos bons, em dois toques |
| **Resumo para a consulta** | Uma página em PDF com os últimos 14 dias e as perguntas da família |
| **Segurança** | Contatos oficiais de Ontário, com fonte e data, mesmo sem internet |
| **Ajustes** | Som, movimento, tamanho do texto, tema, idioma e região, perfil e o que fazer com os dados: levar uma cópia cifrada para outro aparelho, exportar tudo em um arquivo legível ou apagar tudo |

Abaixo de 2 anos, só o adulto usa o app, com microaulas e diário.

## Princípios

- **Dados no aparelho.** Sem conta, sem anúncios e sem telemetria. O banco é cifrado, e a família decide quando exportar, levar uma cópia para outro aparelho ou apagar tudo.
- **Registrar sem interpretar.** O diário lista e conta. Não pontua, não alerta e não recomenda conduta.
- **Sessões com fim.** Sem reprodução automática, prêmios ou sequência de dias.
- **Conforto sensorial.** Som desligado no início, movimento reduzido, texto maior e tema claro ou escuro.
- **Conteúdo revisado.** Nada chega às famílias sem revisão profissional e de uma pessoa autista.

O FocusFoxFun não faz triagem nem diagnóstico e não substitui profissionais de saúde.

## Experimentar o protótipo

```bash
git clone https://github.com/alvyntech/focusfoxfun.git
```

Abra `docs/prototype/onboarding.html` no navegador para começar do zero, ou `docs/prototype/index.html` para ver um exemplo preenchido. Não há nada para instalar. Use dados fictícios: tudo some ao recarregar a página.

Para mudar o protótipo, edite `docs/prototype/src/` ou `docs/prototype/conteudo/` e rode `node docs/prototype/build.mjs`.

## Rodar o app

O app usa um build de desenvolvimento próprio, e não o Expo Go, porque o banco cifrado precisa de um módulo nativo que o Expo Go não tem ([ADR 0001](docs/adr/0001-banco-cifrado-fora-do-backup.md)). A compilação é no seu computador, sem conta na Expo.

**Antes de começar**

- [Node.js](https://nodejs.org) 24
- Para Android: JDK 17, Android Studio e um emulador, conforme o [guia do Expo](https://docs.expo.dev/workflow/android-studio-emulator/)
- Para iOS: um Mac com Xcode 26.4 ou mais novo, CocoaPods e um simulador, conforme o [guia do Expo](https://docs.expo.dev/workflow/ios-simulator/)

**Primeira vez**

```bash
git clone https://github.com/alvyntech/focusfoxfun.git
cd focusfoxfun
npm ci
npm run android   # ou: npm run ios
```

O comando gera a pasta `android/` ou `ios/`, compila, instala o app e abre o servidor. Essas pastas ficam fora do Git: mude o `app.json`, não elas.

**Depois disso**, `npm start` basta. Compile de novo só quando entrar uma biblioteca nativa ou mudar o `app.json`, com `npx expo prebuild --clean` antes.

| Comando | O que faz |
|---|---|
| `npm run check` | Dependências, tipos, lint, formatação e testes. Rode antes de abrir um pull request |
| `npm run dependencias` | Barra bibliotecas de anúncios, análise e telemetria, inclusive as que entram por meio de outra |
| `npm run typecheck` | Confere os tipos |
| `npm run lint` | Roda o ESLint |
| `npm run format:check` | Confere a formatação. `npm run format` corrige |
| `npm test` | Roda os testes, sem simulador |
| `npm run bundle` | Gera o JavaScript dos dois sistemas em `dist/`, com o conteúdo em rascunho |
| `npm run conteudo -- piloto` | Diz o que falta para o conteúdo sair no pacote do piloto. Vale também para `publico` |
| `npm run conteudo:dossie` | Refaz o [dossiê de revisão](docs/conteudo/dossie.md) a partir do conteúdo |
| `npm run icones` | Refaz os ícones do app a partir de `docs/prototype/marca/` |

Sem os comandos acima, o Metro usa o pacote público e para, porque nenhum texto foi revisado. É de propósito ([ADR 0008](docs/adr/0008-trava-de-conteudo.md)). Se usar `npx expo` direto ou compilar pelo Xcode ou Android Studio, defina `FOCUSFOXFUN_PACOTE=desenvolvimento`.

Para instalar uma biblioteca nativa, use `npx expo install <pacote>`.

Cada pull request passa por essas verificações e pelo bundle de iOS e Android no [GitHub Actions](.github/workflows/verificar.yml). Os [roteiros em aparelho](.maestro/README.md) rodam à parte, só a pedido.

### Pastas

| Pasta | O que tem |
|---|---|
| `app/` | As rotas. Cada arquivo só exporta uma tela |
| [`src/features/`](src/features/README.md) | Telas, componentes e hooks, uma pasta por funcionalidade |
| [`src/domain/`](src/domain/README.md) | Regras puras. Não importa React, Expo nem o banco, e o lint barra |
| [`src/data/`](src/data/README.md) | O banco, as migrações e os repositórios |
| [`src/locales/`](src/locales/README.md) | Os textos da interface, uma pasta por idioma e um arquivo por funcionalidade |
| `plugins/` | O que o app muda nos projetos nativos: backup, lista de recentes e o lembrete do piloto |
| [`src/design-system/`](src/design-system/README.md) | Cores, textos, componentes e ilustrações que todas as telas usam |
| [`src/conteudo/`](src/conteudo/README.md) | As brincadeiras e microaulas, por idioma, e as revisões de cada uma |
| `tests/` | Testes do projeto como um todo. Os das telas e das regras ficam ao lado delas |
| [`.maestro/`](.maestro/README.md) | Os roteiros para emulador e simulador, com os dois caminhos do PRD e a atualização. Ainda não rodaram em aparelho |

### Nome e identificador

O app se chama **FocusFoxFun**, com o lema **Play while you wait**, que fica em inglês em todos os idiomas. O identificador é `com.alvyntech.focusfoxfun`, no `app.json`. Ele não pode mudar depois do primeiro build do piloto, porque isso separaria as famílias do diário que já escreveram. O que falta conferir sobre o nome está na [verificação](docs/marca/verificacao-do-nome.md).

### Gerar um build para testes

O `eas.json` tem quatro perfis: `desenvolvimento`, `equipe`, `piloto` e `publico`. O `equipe` leva o app com conteúdo em rascunho ao TestFlight, só para testadores internos. O passo a passo está em [docs/piloto](docs/piloto/README.md). O projeto no EAS é o `@maarkn/focus-fox-fun`, e o primeiro build de iOS, 0.1.0 (2), foi enviado ao App Store Connect em 31/12/2026.

## Tecnologia

Expo SDK 58, React Native e TypeScript ([ADR 0004](docs/adr/0004-expo-sdk-58.md)), com componentes próprios, sem biblioteca de estilo ([ADR 0005](docs/adr/0005-estilos-sem-biblioteca.md)). O SQLite local é cifrado com SQLCipher e fica fora do backup do sistema ([ADR 0007](docs/adr/0007-chave-e-abertura-do-banco.md)). O PDF do resumo é gerado no aparelho, sem rede. O conteúdo fica separado do código, em [arquivos por idioma](src/conteudo/README.md), com a versão de cada item. O primeiro pacote cobre pt-BR e en-CA. O francês canadense entra depois da revisão nativa.

## Documentação

| Documento | O que tem |
|---|---|
| [PRD](docs/prd-focusfoxfun.md) | Público, requisitos, critérios de aceite, limites e validação |
| [Glossário](docs/GLOSSARY.md) | Os termos do projeto, e os que evitamos |
| [Banco](docs/diagrams/database.md) | O que o app guarda no aparelho |
| [Decisões](docs/adr/) | O que foi decidido, e por quê |
| [Privacidade](docs/privacidade/README.md) | Regras aplicáveis, dúvidas para o advogado e rascunhos da política e do termo do piloto |
| [Perguntas e respostas](docs/drafts/perguntas-v1.md) | A entrevista que fechou o escopo da v1 |
| [Guia de revisão](docs/conteudo/guia-de-revisao.md) | Como uma brincadeira ou microaula é revisada e aprovada, com o dossiê-modelo e o [dossiê de todos os itens](docs/conteudo/dossie.md) |
| [Protótipo](docs/prototype/README.md) | Como explorar, fontes consultadas e testes |
| [Validação](docs/validacao/README.md) | Termo, roteiros e modelo de achados. As conversas ainda não aconteceram |
| [Backlog da v1](docs/drafts/backlog-v1.md) | Ponto de partida dos marcos, épicos e tarefas |
| [Piloto](docs/piloto/README.md) | Contas, assinatura, TestFlight, Google Play, instruções para as famílias e relatos de erro |
| [Verificação do nome](docs/marca/verificacao-do-nome.md) | A escolha de FocusFoxFun, o que falta conferir e a verificação de "Pipali" |
| [Acessibilidade em aparelhos](docs/design/acessibilidade.md) | Roteiro com leitor de tela, medida dos 2 cm e letra grande. Ninguém percorreu ainda |
| [Imagem de compartilhamento](docs/design/og/README.md) | Como editar e gerar a prévia social |

## Privacidade neste repositório

Não coloque nome, foto, relato ou documento de nenhuma criança em issues, capturas ou testes. Use dados fictícios, como os do protótipo.

## In English

**FocusFoxFun is a family app with short play ideas, mini lessons and a private journal for parents and caregivers of children aged 0 to 5 who are waiting for a developmental or autism assessment, or for services, starting in Ontario, Canada.** Families can bring a one-page PDF summary to their next appointment, and take an encrypted copy of their data to a new device, export it, or erase everything, all without an account. No ads, no telemetry, and data stays on the device. FocusFoxFun does not screen or diagnose, and it does not replace health professionals. A working [HTML prototype](docs/prototype/README.md) is available in English, French and Portuguese, and the iOS and Android app has every v1 screen built and passing automated tests. Nothing has been compiled or opened on a real device yet, and none of the 12 play ideas or 10 mini lessons has the professional and autistic-reviewer sign-off the pilot requires.

## En français

**FocusFoxFun est une appli pour les familles d’enfants de 0 à 5 ans en attente d’une évaluation du développement ou de services, d’abord en Ontario.** Elle propose de courts jeux à deux, des mini-leçons et un journal conservé sur l’appareil, un résumé d’une page pour le rendez-vous, une copie chiffrée pour changer d’appareil et l’effacement complet des données. FocusFoxFun ne fait ni dépistage ni diagnostic et ne remplace pas les professionnels de la santé. Un [prototype HTML](docs/prototype/README.md) est disponible en français, en anglais et en portugais, et l’application iOS et Android a tous les écrans de la v1, avec des tests automatisés qui passent. Rien n’a encore été compilé ni ouvert sur un appareil réel, et aucune des 12 activités ni des 10 mini-leçons n’a encore l’approbation professionnelle et autiste exigée par le projet pilote. Le français canadien de l’app elle-même n’a pas encore été relu par une personne native.

---

Feito pela [Alvyn Tech](https://alvyntech.com).
