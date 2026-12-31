# Pipali: brincadeiras, microaulas e diário para famílias à espera de uma avaliação infantil

![Pipali. Um tempo só de vocês. Uma raposa adulta e um filhote empinam uma pipa.](docs/design/og/pipali-og.png)

Pipali é um projeto de app para famílias com crianças de 0 a 5 anos que aguardam uma avaliação do desenvolvimento, inclusive de autismo, ou um atendimento. Ele ajuda o adulto a escolher algo simples para fazer hoje e a chegar à próxima consulta com exemplos anotados.

O primeiro mercado é Ontário, no Canadá, com atenção às famílias recém-chegadas: a interface pode ficar em português e o resumo da consulta, em inglês.

**Situação:** o protótipo está pronto. O app para iOS e Android ainda não começou. As brincadeiras e microaulas são exemplos, sem revisão profissional nem de pessoas autistas. Pipali é um nome em teste.

[Protótipo](docs/prototype/README.md) · [PRD](docs/prd-pipali.md) · [Board](https://github.com/orgs/alvyntech/projects/12) · [Issues](../../issues) · [In English](#in-english) · [En français](#en-français)

![Telas Início, Juntos, Diário e Resumo do protótipo, com dados fictícios](docs/design/media/telas-do-prototipo.png)

## O que a v1 vai fazer

| Parte | Para quê |
|---|---|
| **Juntos** | Três brincadeiras curtas para o adulto e a criança, a partir de 2 anos. A sessão termina na terceira e sugere algo longe da tela |
| **Microaulas** | Uma ideia por vez, em três passos. Dá para tentar hoje ou só ler |
| **Diário** | Sono, alimentação, banheiro, momentos difíceis e momentos bons, em dois toques |
| **Resumo para a consulta** | Uma página em PDF com os últimos 14 dias e as perguntas da família |
| **Segurança** | Contatos oficiais de Ontário, com fonte e data, mesmo sem internet |

Abaixo de 2 anos, só o adulto usa o app, com microaulas e diário.

## Princípios

- **Dados no aparelho.** Sem conta, sem anúncios e sem telemetria. O banco é cifrado, e a família decide quando exportar, levar uma cópia para outro aparelho ou apagar tudo.
- **Registrar sem interpretar.** O diário lista e conta. Não pontua, não alerta e não recomenda conduta.
- **Sessões com fim.** Sem reprodução automática, prêmios ou sequência de dias.
- **Conforto sensorial.** Som desligado no início, movimento reduzido, texto maior e tema claro ou escuro.
- **Conteúdo revisado.** Nada chega às famílias sem revisão profissional e de uma pessoa autista.

O Pipali não faz triagem nem diagnóstico e não substitui profissionais de saúde.

## Experimentar o protótipo

```bash
git clone https://github.com/alvyntech/pipali.git
```

Abra `docs/prototype/onboarding.html` no navegador para começar do zero, ou `docs/prototype/index.html` para ver um exemplo preenchido. Não há nada para instalar. Use dados fictícios: tudo some ao recarregar a página.

Para mudar o protótipo, edite `docs/prototype/src/` ou `docs/prototype/conteudo/` e rode `node docs/prototype/build.mjs`.

## Tecnologia prevista

Expo, React Native e TypeScript, com SQLite local cifrado e PDF gerado no aparelho. O conteúdo fica separado do código, em arquivos versionados por idioma. O primeiro pacote cobre pt-BR e en-CA. O francês canadense entra depois da revisão nativa.

## Documentação

| Documento | O que tem |
|---|---|
| [PRD](docs/prd-pipali.md) | Público, requisitos, critérios de aceite, limites e validação |
| [Glossário](docs/GLOSSARY.md) | Os termos do projeto, e os que evitamos |
| [Decisões](docs/adr/) | O que foi decidido, e por quê |
| [Perguntas e respostas](docs/drafts/perguntas-v1.md) | A entrevista que fechou o escopo da v1 |
| [Guia de revisão](docs/conteudo/guia-de-revisao.md) | Como uma brincadeira ou microaula é revisada e aprovada, com o dossiê-modelo |
| [Protótipo](docs/prototype/README.md) | Como explorar, fontes consultadas e testes |
| [Backlog da v1](docs/drafts/backlog-v1.md) | Ponto de partida dos marcos, épicos e tarefas |
| [Imagem de compartilhamento](docs/design/og/README.md) | Como editar e gerar a prévia social |

## Privacidade neste repositório

Não coloque nome, foto, relato ou documento de nenhuma criança em issues, capturas ou testes. Use dados fictícios, como os do protótipo.

## In English

**Pipali is a planned family app with short play ideas, mini lessons and a private journal for parents and caregivers of children aged 0 to 5 who are waiting for a developmental or autism assessment, or for services, starting in Ontario, Canada.** Families will be able to bring a one-page summary to their next appointment. No account, no ads, and data stays on the device. Pipali does not screen or diagnose, and it does not replace health professionals. A working [HTML prototype](docs/prototype/README.md) is available in English, French and Portuguese. The iOS and Android app has not been built yet.

## En français

**Pipali est un projet d’appli pour les familles d’enfants de 0 à 5 ans en attente d’une évaluation du développement ou de services, d’abord en Ontario.** Elle proposera de courts jeux à deux, des mini-leçons et un journal conservé sur l’appareil. Pipali ne fait ni dépistage ni diagnostic et ne remplace pas les professionnels de la santé. Un [prototype HTML](docs/prototype/README.md) est disponible en français, en anglais et en portugais.

---

Feito pela [Alvyn Tech](https://alvyntech.com).
