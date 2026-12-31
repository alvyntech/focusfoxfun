# O build para se o conteúdo não estiver revisado

O PRD exige que nenhum rascunho nem tradução sem revisão chegue a uma família (RF09), e hoje todos os itens são rascunho. Decidimos que a conferência acontece quando o Metro carrega a configuração, porque todo JavaScript do app passa por ele: o build do EAS, o do Xcode, o do Gradle, o `expo export` e o `eas update`. Se um item não tiver as duas aprovações, não há pacote.

A variável `FOCUSFOXFUN_PACOTE` escolhe o pacote:

| Pacote | O que exige |
|---|---|
| `desenvolvimento` | Só a estrutura dos arquivos. Aceita rascunho |
| `piloto` e `publico` | As duas aprovações em cada item, em pt-BR e en-CA, e ao menos 6 brincadeiras e 5 microaulas. Em cada faixa, uma sessão possível (3 brincadeiras, menos abaixo de 2 anos) e 1 microaula |

**Sem a variável, vale `publico`.** `NODE_ENV` não entra na conta. Quem desenvolve pede o rascunho de forma explícita, pelos comandos do `package.json`.

Cada aprovação guarda o SHA-256 do que foi aprovado: textos, inclusive as palavras dentro do quadro de cada brincadeira, versão, idioma, faixas e arte. Se algo mudar, a impressão digital deixa de bater e o item volta a ser rascunho, sem depender de alguém lembrar.

**Opções consideradas**

- Só um teste: não impede quem gera um build sem rodar os testes.
- Conferir no `app.config`: também é lido por `expo install` e `expo config`, que parariam sem motivo.
- Tirar os rascunhos do pacote em silêncio: o app sairia com menos itens sem ninguém decidir. Retirar um item é uma mudança no arquivo, que passa por pull request.

**Consequências**

- `npx expo start` e `npx expo export` param sem a variável. `npm start` e `npm run bundle` já a definem.
- O build do piloto só passa depois da revisão do catálogo ([#37](https://github.com/alvyntech/focusfoxfun/issues/37)).
- A trava confere se a aprovação foi registrada, não se ela aconteceu. Isso continua com quem confere o pull request.
- Quem definir `FOCUSFOXFUN_PACOTE=desenvolvimento` consegue gerar uma versão com rascunhos. No `eas.json`, só os perfis `desenvolvimento` e `equipe` fazem isso, e um teste confere.
- O perfil `equipe` leva rascunhos ao TestFlight para testar o app em aparelho antes da revisão. A trava não alcança o que acontece depois do envio: esse build vai **só para testadores internos**, nunca para um grupo externo, uma família ou a loja.
- A trava está em TypeScript e o Node a lê sem compilar, o que pede o Node 22.18 ou mais novo.
- Mudar o formato do texto que gera a impressão digital reabre a revisão de todos os itens.
