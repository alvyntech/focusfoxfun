# Backlog do FocusFoxFun até a v1

Ponto de partida das [issues](https://github.com/alvyntech/focusfoxfun/issues), escrito a partir do [PRD](../prd-focusfoxfun.md) e do [protótipo](../prototype/README.md). O andamento e as mudanças ficam no [board](https://github.com/orgs/alvyntech/projects/12), não neste arquivo.

Os épicos E1 a E7 são as issues #1 a #7. As tarefas T01 a T42 são as issues #8 a #49, na mesma ordem.

**Em 31/12/2026**, todas as telas de T06 a T29, T41 e T42 têm código e testes automatizados na main. Nenhuma foi aberta em aparelho, compilada nem revisada por pessoa. O que falta em cada issue está no [board](https://github.com/orgs/alvyntech/projects/12) e no comentário mais recente dela.

Revisto em 31/12/2026 com as [perguntas e respostas sobre a v1](perguntas-v1.md). Os termos estão no [glossário](../GLOSSARY.md).

## Repositório

- **Nome:** `focusfoxfun`
- **Descrição:** App para famílias à espera de uma avaliação infantil: brincadeiras curtas, microaulas e diário no aparelho. Family app for parents waiting for a developmental or autism assessment. React Native + Expo
- **Topics:** `autism` `autismo` `neurodiversity` `early-childhood` `child-development` `parenting` `caregivers` `family` `play` `journal` `offline-first` `privacy` `accessibility` `i18n` `react-native` `expo` `typescript` `sqlite` `ontario` `canada`
- **Imagem social:** `docs/design/og/focusfoxfun-og.png`

## Marcos

| Marco | Pronto quando |
|---|---|
| **v0.1 Validação e base** | As famílias foram ouvidas, a tela inicial foi escolhida e o projeto abre em iOS e Android com o banco local |
| **v0.2 Juntos e microaulas** | Um adulto entra sem conta, faz uma sessão que termina sozinha e lê uma microaula |
| **v0.3 Diário, resumo e dados** | Dá para registrar, gerar a página da consulta, exportar e apagar tudo |
| **v0.4 Piloto** | De 10 a 15 famílias usaram o app por quatro semanas e há uma decisão registrada |
| **v1.0 Primeira versão pública** | O app está nas lojas em pt-BR e en-CA, só com conteúdo revisado |

O PRD condiciona o que vem depois do piloto ao resultado dele. A base do app, em E2, pode começar junto com as entrevistas. As tarefas da v1.0 só começam depois da decisão em T35.

## Épicos

| Código | Título | Marco | Tarefas |
|---|---|---|---|
| E1 | [Épico] Validação antes de desenvolver | v0.1 | T01 a T05 |
| E2 | [Épico] Base do app e dados no aparelho | v0.1 | T06 a T12 |
| E3 | [Épico] Primeiro uso, Juntos e microaulas | v0.2 | T13 a T20 |
| E4 | [Épico] Diário e resumo para a consulta | v0.3 | T21 a T24 |
| E5 | [Épico] Segurança, conforto e controle dos dados | v0.3 | T25 a T29 e T41 |
| E6 | [Épico] Piloto com famílias | v0.4 | T30 a T35 e T42 |
| E7 | [Épico] Primeira versão pública | v1.0 | T36 a T40 |

---

## E1 · Validação antes de desenvolver

### T01 · [Validação] Ouvir famílias e profissionais com o protótipo
Marco v0.1 · RF02 · Label `documentation`

Antes de fechar a tela inicial, o catálogo e os textos, precisamos saber se a proposta faz sentido para quem espera e para quem recebe a folha na consulta.

- [ ] Preparar o termo de participação e o roteiro, só com dados fictícios
- [ ] Ouvir de 8 a 10 famílias em Ontário, metade de brasileiras recém-chegadas e metade que usa o app em inglês, e de 3 a 5 profissionais
- [ ] Perguntar “O que você faria hoje?” e “O que levaria para a consulta?”
- [ ] Registrar os achados sem dados que identifiquem alguém

**Aceite:** há um resumo dos achados em `docs/` e uma lista do que muda no PRD. Todo conteúdo entendido como teste da criança foi marcado para revisão.

### T02 · [Validação] Comparar as três telas iniciais
Marco v0.1 · RF02 · Label `documentation` · Junto com T01

A tela A abre com brincadeiras, a B com a microaula e a C com o diário.

- [ ] Alternar a ordem das telas entre os participantes
- [ ] Anotar quem completa a primeira ação sem ajuda
- [ ] Separar os resultados por faixa etária

**Aceite:** a escolha está registrada com a proporção de cada tela por faixa. Se a amostra não permitir concluir, isso está escrito. Em caso de empate ou amostra insuficiente, fica a tela B, que serve às três faixas.

### T03 · [Conteúdo] Revisar uma brincadeira e uma microaula como modelo
Marco v0.1 · RF09 · Label `documentation`

É o próximo passo do PRD: acertar o processo em dois itens antes de revisar o catálogo.

- [ ] Contratar a revisão profissional e a de adultos autistas, com pagamento
- [ ] Revisar os dois itens em pt-BR e en-CA
- [ ] Escrever o guia de revisão a partir do que mudou

**Aceite:** os dois itens têm as duas aprovações e a data, e outra pessoa consegue repetir o processo pelo guia.

### T04 · [Marca] Verificar o nome FocusFoxFun
Marco v0.1 · Label `documentation`

O nome é provisório e ninguém verificou marca, domínio ou lojas.

- [ ] Buscar nos registros de marca do Canadá e do Brasil
- [ ] Buscar na App Store, no Google Play e em domínios
- [ ] Testar a pronúncia em português, inglês e francês

**Aceite:** a decisão de manter ou trocar o nome está registrada antes de reservar o identificador do app.

### T05 · [Privacidade] Mapear as obrigações de privacidade e o enquadramento do app
Marco v0.1 · Label `documentation`

O diário reúne informações sobre a rotina de uma criança. O limite entre registrar e avaliar orienta o resto do projeto.

- [ ] Listar as regras aplicáveis em Ontário e no Canadá, com fonte oficial e data
- [ ] Confirmar a posição da Health Canada sobre software que só registra a rotina
- [ ] Escrever o ADR “registrar sem interpretar”
- [ ] Separar as dúvidas que exigem um advogado
- [ ] Levar ao advogado a exigência de francês no Québec, porque a loja libera por país

**Aceite:** o ADR está publicado e as dúvidas jurídicas têm responsável.

---

## E2 · Base do app e dados no aparelho

### T06 · [Base] Criar o projeto Expo para iOS e Android
Marco v0.1 · Label `enhancement`

- [ ] Escolher a versão do Expo pela documentação do dia
- [ ] Configurar TypeScript estrito, lint, formatação e testes
- [ ] Separar `app/`, `features/`, `domain/` e `data/`, com `domain/` sem React nem banco
- [ ] Documentar no README como rodar

**Aceite:** o projeto abre nos dois sistemas a partir de um clone limpo.

### T07 · [CI] Verificar tipos, lint, testes e bundle em cada pull request
Marco v0.1 · Label `enhancement` · Depende de T06

- [ ] Rodar as quatro verificações no GitHub Actions
- [ ] Barrar SDKs de anúncios, análise e telemetria nas dependências

**Aceite:** um pull request com erro de tipo ou com uma dependência proibida não passa.

### T08 · [Design] Levar cores, fontes e componentes do protótipo para o app
Marco v0.1 · RF08 · Label `enhancement` · Depende de T06

- [ ] Definir os tokens de cor, texto, espaço e raio nos temas claro e escuro
- [ ] Criar botão, cartão, campo, seletor e diálogo
- [ ] Criar um token de 2 cm para os alvos infantis
- [ ] Levar as raposas, a pipa e os ícones como vetores

**Aceite:** o contraste cumpre WCAG AA nos dois temas e uma tela interna mostra todos os componentes.

### T09 · [Navegação] Montar as abas e as rotas
Marco v0.1 · Label `enhancement` · Depende de T08

- [ ] Criar Início, Juntos, Microaulas, Diário e Resumo
- [ ] Criar Ajustes e Segurança
- [ ] Ligar a tela inicial escolhida em T02

**Aceite:** todas as rotas abrem por toque e por link, e o botão voltar do Android funciona.

### T10 · [Dados] Modelar o banco local e as migrações
Marco v0.1 · RF01, RF05 · Label `enhancement` · Depende de T06

- [ ] Modelar perfil, ajustes, sessões, brincadeira da vez, microaulas, diário e perguntas
- [ ] Guardar datas no fuso do aparelho, sem deslocar o dia
- [ ] Testar uma migração com dados existentes
- [ ] Guardar a sessão no histórico só quando houver ao menos uma brincadeira feita, no dia em que começou
- [ ] Guardar as perguntas da família como uma lista

**Aceite:** fechar, atualizar e reabrir o app preserva todos os itens acima. Nenhuma coluna guarda pontuação ou análise.

### T11 · [Dados] Cifrar o banco e proteger o diário no aparelho
Marco v0.1 · RF08 · Label `enhancement` · Depende de T06 · Antes de T10 terminar

O backup do iOS ou do Android pode levar o diário para a nuvem sem que a família perceba. A decisão está no [ADR 0001](../adr/0001-banco-cifrado-fora-do-backup.md).

- [ ] Cifrar o banco com SQLCipher e guardar a chave só no cofre do aparelho
- [ ] Deixar o banco e a chave fora do backup do sistema, no iOS e no Android
- [ ] Recusar a gravação se o build sair sem SQLCipher
- [ ] Cobrir a imagem do app na lista de recentes

**Aceite:** a decisão está aplicada e conferida nos projetos nativos, e o texto de privacidade do app diz o mesmo.

### T12 · [Conteúdo] Empacotar brincadeiras e microaulas com trava de revisão
Marco v0.1 · RF09 · Label `enhancement` · Depende de T06

- [ ] Validar cada item: versão, faixa, idioma, duas revisões e data
- [ ] Trocar os identificadores numéricos do protótipo por textos estáveis
- [ ] Reabrir a revisão quando o texto de uma versão mudar
- [ ] Separar o pacote de desenvolvimento, que aceita rascunho, dos pacotes do piloto e público

**Aceite:** o build do piloto e o público falham se houver um item sem as duas aprovações. O teste cobre rascunho, tradução sem revisão e texto alterado depois da aprovação.

---

## E3 · Primeiro uso, Juntos e microaulas

### T13 · [Boas-vindas] Entrar sem conta, com apelido opcional e faixa etária
Marco v0.2 · RF01 · Label `enhancement` · Depende de T09 e T10

- [ ] Pedir a faixa: abaixo de 2, 2 a 3 ou 4 a 5 anos
- [ ] Aceitar apelido vazio e não pedir nome completo, foto ou diagnóstico
- [ ] Mostrar o que o app não faz e os ajustes de conforto

**Aceite:** a família chega ao início sem conta nem internet, e trocar a faixa depois não apaga registros.

### T14 · [Idade] Bloquear Juntos abaixo de 2 anos em todos os caminhos
Marco v0.2 · RF01 · Label `enhancement` · Depende de T13 e T16

- [ ] Ocultar Juntos do início e das abas
- [ ] Impedir a entrada pelo histórico, por link e pela retomada de sessão
- [ ] Encerrar a sessão aberta se a faixa mudar para abaixo de 2
- [ ] Manter diário, ajuda e microaulas, e não convidar a criança para a tela
- [ ] Manter guardadas as sessões antigas, visíveis só nas exportações

**Aceite:** há um teste automático para cada caminho de entrada.

### T15 · [Início] Mostrar uma ação fácil de encontrar
Marco v0.2 · RF02 · Label `enhancement` · Depende de T02 e T09

- [ ] Implementar a tela escolhida
- [ ] Adaptar a tela para a faixa abaixo de 2 anos
- [ ] Mostrar a ideia de hoje até o fim do dia. “Fizemos” e “Tirar de hoje” a removem, sem histórico

**Aceite:** a ação principal aparece sem rolagem em um celular de 320 px de largura.

### T16 · [Juntos] Criar a sessão de três brincadeiras com fim
Marco v0.2 · RF03 · Label `enhancement` · Depende de T10 e T12

- [ ] Preparar a sessão: escolher ou trocar as três brincadeiras
- [ ] Mostrar a etapa e manter pular, pausar e parar sempre à vista
- [ ] Terminar depois da terceira e oferecer uma ideia para depois, longe da tela, sem perguntar como foi
- [ ] Preservar a brincadeira da vez ao fechar o app
- [ ] Esconder as abas e o diário durante a sessão

**Aceite:** nenhuma ação leva direto a outra sessão. Pular as três também encerra. Não há prêmio nem reprodução automática. Uma sessão sem nenhuma brincadeira feita não é guardada.

### T17 · [Juntos] Construir as 12 brincadeiras interativas
Marco v0.2 · RF03, RF08 · Label `enhancement` · Depende de T08 e T16

- [ ] Agrupar as brincadeiras por tipo de interação e reaproveitar componentes
- [ ] Mostrar o roteiro do adulto e o convite curto
- [ ] Funcionar sem som e com movimento reduzido

**Aceite:** as 12 abrem com o conteúdo do pacote e os alvos infantis têm ao menos 2 cm em um aparelho real.

### T18 · [Juntos] Avisar o adulto na segunda sessão do dia
Marco v0.2 · Label `enhancement` · Depende de T16

- [ ] Mostrar um aviso neutro antes da segunda sessão
- [ ] Permitir continuar sem justificar

**Aceite:** o aviso aparece só para o adulto, volta a zero no dia seguinte e não cita tempo como falha. Uma sessão pertence ao dia em que começou.

### T19 · [Microaulas] Ler em três passos e escolher uma ideia
Marco v0.2 · RF04 · Label `enhancement` · Depende de T10 e T12

- [ ] Mostrar as dez microaulas em três passos
- [ ] Fazer “Vou tentar hoje” substituir a ideia de hoje
- [ ] Fazer “Só li” fechar sem criar uma ideia de hoje

**Aceite:** existe no máximo uma ideia de hoje, e ela some à meia-noite.

### T20 · [Idiomas] Separar os textos e trocar o idioma sem reiniciar
Marco v0.2 · Label `enhancement` · Depende de T09

- [ ] Extrair os textos de pt-BR e en-CA
- [ ] Preparar fr-CA na estrutura, sem liberar no pacote
- [ ] Manter região e idioma como escolhas separadas

**Aceite:** a troca vale na hora, não muda a região e não traduz o que a família escreveu. Um teste acusa chave sem tradução.

---

## E4 · Diário e resumo para a consulta

### T21 · [Diário] Registrar um dos cinco temas em dois toques
Marco v0.3 · RF05 · Label `enhancement` · Depende de T10

- [ ] Oferecer Sono, Alimentação, Banheiro, Momento difícil e Momento bom
- [ ] Preencher data e hora e deixar os detalhes opcionais
- [ ] Permitir a entrada a partir do início

**Aceite:** abrir um tema e salvar leva até 10 s. Nenhuma nota dispara alerta ou recomendação.

### T22 · [Diário] Listar, filtrar, editar e apagar registros
Marco v0.3 · RF05 · Label `enhancement` · Depende de T21

- [ ] Listar do mais novo para o mais antigo e filtrar por tema
- [ ] Editar e apagar
- [ ] Atualizar a prévia do resumo a cada mudança

**Aceite:** um registro editado ou apagado muda na lista e no resumo sem reabrir o app.

### T23 · [Resumo] Montar o conteúdo dos últimos 14 dias
Marco v0.3 · RF06 · Label `enhancement` · Depende de T21

- [ ] Incluir hoje e os 13 dias anteriores
- [ ] Somar por tema, listar os registros e incluir as perguntas da família
- [ ] Deixar fora sessões e brincadeiras
- [ ] Escolher o idioma do documento e manter as notas no original
- [ ] Criar a lista de perguntas da família, com edição e exclusão. Elas ficam até serem apagadas

**Aceite:** os testes cobrem o registro de 13 dias, que entra, o de 14 dias, que não entra, e a virada do horário de verão. Não há gráfico nem comparação.

### T24 · [Resumo] Gerar o PDF de uma página e o texto completo
Marco v0.3 · RF06 · Label `enhancement` · Depende de T23

- [ ] Gerar o PDF no aparelho, sem rede
- [ ] Avisar quando a página trouxer só uma seleção e oferecer o texto completo
- [ ] Preservar acentos e outros alfabetos
- [ ] Compartilhar só por ação do adulto
- [ ] Dar prioridade às perguntas, em até meia página, depois às contagens e aos registros mais recentes

**Aceite:** o PDF tem sempre uma página, inclusive com muitos registros, e abre igual nos dois sistemas.

---

## E5 · Segurança, conforto e controle dos dados

### T25 · [Segurança] Mostrar os contatos oficiais por região sem internet
Marco v0.3 · RF07 · Label `enhancement` · Depende de T20

- [ ] Incluir Ontário, com fonte e data da consulta, e “Outro lugar”, com um texto geral
- [ ] Conferir cada contato na fonte oficial
- [ ] Abrir links externos só por toque do adulto

**Aceite:** a tela funciona em modo avião e trocar o idioma não muda a região.

### T26 · [Ajustes] Reunir som, movimento, texto e tema
Marco v0.3 · RF08 · Label `enhancement`, `accessibility` · Depende de T08 e T10

- [ ] Começar com o som desligado
- [ ] Respeitar o movimento reduzido e o tamanho de fonte do sistema
- [ ] Guardar as escolhas

**Aceite:** os ajustes valem na hora e continuam ao reabrir. Nada fica cortado com a fonte grande.

### T27 · [Dados] Exportar tudo por escolha da família
Marco v0.3 · RF08 · Label `enhancement` · Depende de T10

- [ ] Gerar o JSON completo e versionado
- [ ] Avisar antes que o arquivo pode ser lido por quem o receber e que não serve para restaurar

**Aceite:** o arquivo contém todos os dados da família e nada é gerado sem confirmação.

### T28 · [Dados] Apagar tudo em dois passos
Marco v0.3 · RF08 · Label `enhancement` · Depende de T10 e T24

- [ ] Pedir duas confirmações e explicar o que será apagado
- [ ] Remover banco, chave, ajustes e arquivos temporários

**Aceite:** cancelar em qualquer passo mantém tudo. Depois de apagar, o app volta às boas-vindas e não sobra arquivo.

### T29 · [Acessibilidade] Percorrer o app com leitor de tela e em aparelhos reais
Marco v0.3 · RF08 · Label `accessibility` · Depende de T17, T24 e T26

- [ ] Fazer os dois caminhos do PRD com VoiceOver e TalkBack
- [ ] Medir com régua os alvos infantis em telas de tamanhos diferentes
- [ ] Conferir ordem de foco, rótulos e contraste

**Aceite:** os dois caminhos terminam sem ajuda visual e os alvos têm ao menos 2 cm.

### T41 · [Dados] Criar e restaurar a cópia cifrada
Marco v0.3 · RF08 · Label `enhancement` · Depende de T10 e T11

O banco fica fora do backup do sistema. Sem uma cópia própria, a família perde o diário ao trocar de aparelho.

- [ ] Criar um arquivo cifrado com uma senha escolhida pela família
- [ ] Avisar antes que ninguém recupera a senha perdida
- [ ] Trazer a cópia pelas boas-vindas e pelos Ajustes
- [ ] Mostrar o que há na cópia e pedir confirmação antes de substituir os dados

**Aceite:** uma cópia feita no iOS abre no Android, e o contrário também. Senha errada, arquivo danificado ou desistência não mudam nada. Restaurar substitui tudo e não junta diários.

---

## E6 · Piloto com famílias

### T30 · [Conteúdo] Revisar as 12 brincadeiras e as 10 microaulas
Marco v0.4 · RF09 · Label `documentation` · Depende de T03 e T12

- [ ] Revisar cada item em pt-BR e en-CA com profissional e pessoa autista
- [ ] Fazer a revisão nativa dos dois idiomas
- [ ] Retirar do pacote o que for contestado, até nova revisão
- [ ] Reduzir o catálogo se faltar revisão, até o mínimo de 6 brincadeiras e 5 microaulas

**Aceite:** todos os itens do pacote do piloto passam pela trava de T12.

### T31 · [Testes] Automatizar os dois caminhos do PRD
Marco v0.4 · Label `enhancement` · Depende de T14, T19 e T24

- [ ] Cobrir adulto com bebê: microaula, “Só li”, Momento bom e pergunta
- [ ] Cobrir criança de 3 anos: sessão, pular, encerrar, diário e resumo em outro idioma
- [ ] Cobrir a atualização do app com dados existentes

**Aceite:** os três roteiros passam em iOS e Android.

### T32 · [Build] Gerar as versões de teste para iOS e Android
Marco v0.4 · Depende de T04, T31, T41 e T42

- [ ] Preparar as contas, a assinatura e o identificador, que será o mesmo da v1.0 para manter o diário das famílias
- [ ] Distribuir pelo TestFlight e pelo teste do Google Play
- [ ] Definir como chegam os relatos de erro, sem telemetria

**Aceite:** uma pessoa de fora instala nos dois sistemas seguindo só as instruções.

### T33 · [Privacidade] Publicar a política e o termo do piloto
Marco v0.4 · Label `documentation` · Depende de T05, T11, T27 e T41

- [ ] Escrever a política em pt-BR, en-CA e fr-CA
- [ ] Explicar no termo o que é perguntado, que o diário não é recolhido e como sair
- [ ] Levar os textos à revisão jurídica
- [ ] Explicar que, sem a cópia cifrada, o diário não passa para outro aparelho

**Aceite:** os textos batem com o comportamento do app e estão acessíveis antes da instalação.

### T34 · [Validação] Conduzir o piloto de quatro semanas
Marco v0.4 · Label `documentation` · Depende de T30, T32 e T33

- [ ] Receber por e-mail a mensagem semanal de cada família, que ela edita e envia se quiser
- [ ] Acompanhar de 10 a 15 famílias, com conversa no início e no fim
- [ ] Observar Juntos à parte: quem fez duas sessões na quarta semana
- [ ] Perguntar aos profissionais que viram o resumo se ele poupou tempo
- [ ] Contar quantas famílias tiveram consulta no período
- [ ] Contar como semana de uso a que tem ao menos um dia com registro escrito, sessão ou microaula lida

**Aceite:** os resultados respondem às metas de 50% em três semanas distintas e de 70% de “sim” ou “em parte”. Se nenhuma família levou a folha, a utilidade fica como inconclusiva.

### T35 · [Decisão] Decidir entre seguir, reduzir ou interromper
Marco v0.4 · Label `documentation` · Depende de T34

- [ ] Comparar os resultados com as metas
- [ ] Avaliar uma edição só para adultos, se Juntos exigir direção constante
- [ ] Atualizar o PRD e as issues da v1.0

**Aceite:** a decisão está em um ADR, com os números e o que muda na v1.0.

### T42 · [Piloto] Lembrar a mensagem semanal com uma notificação local
Marco v0.4 · Label `enhancement` · Depende de T16, T19 e T21

O piloto precisa saber em que semanas o app foi usado, sem telemetria. A família conta por e-mail, e o app só ajuda a lembrar e a preencher.

- [ ] Agendar no aparelho uma notificação por semana, com permissão do adulto e sem Firebase
- [ ] Mostrar só “FocusFoxFun: como foi a semana?”
- [ ] Abrir um e-mail com os dias de uso, as sessões e a pergunta “como foi?”, sem apelido nem conteúdo do diário
- [ ] Contar os dias pelo que já está guardado: registro escrito, sessão ou microaula lida

**Aceite:** nada é enviado sem o adulto tocar em enviar, e o app não guarda a resposta. Recusar a permissão não bloqueia nada. O build público não traz a notificação.

---

## E7 · Primeira versão pública

### T36 · [Correções] Resolver o que o piloto mostrou
Marco v1.0 · Label `enhancement` · Depende de T35

- [ ] Abrir uma issue por problema aceito
- [ ] Rever os itens de conteúdo contestados

**Aceite:** nenhum problema que impeça os dois caminhos do PRD continua aberto.

### T37 · [Marca] Preparar o ícone, a abertura e as imagens das lojas
Marco v1.0 · Label `needs design` · Depende de T04 e T35

- [ ] Gerar os ícones a partir de `docs/prototype/marca/`
- [ ] Criar as capturas em pt-BR e en-CA, com dados fictícios

**Aceite:** as imagens mostram o app real e cumprem os tamanhos das duas lojas.

### T38 · [Lojas] Preencher as fichas e as declarações
Marco v1.0 · Label `documentation` · Depende de T33 e T37

- [ ] Escrever as fichas em pt-BR e en-CA
- [ ] Preencher privacidade, faixa etária e categoria
- [ ] Tirar qualquer promessa de tratamento, diagnóstico ou avanço da criança

**Aceite:** outra pessoa comparou as fichas com o app e com a política.

### T39 · [Lojas] Publicar a v1.0
Marco v1.0 · Depende de T36 e T38

- [ ] Conferir de novo os contatos de T25
- [ ] Rodar a trava de conteúdo no pacote final
- [ ] Confirmar a resposta jurídica sobre o Québec, de T05
- [ ] Conferir que a notificação do piloto não está no pacote
- [ ] Enviar para análise, com disponibilidade só no Canadá

**Aceite:** o app está disponível nas duas lojas e a versão publicada tem tag no repositório.

### T40 · [Suporte] Preparar o canal de relatos e a primeira correção
Marco v1.0 · Label `documentation` · Depende de T38

- [ ] Abrir um canal para “isto não foi bom para nós”
- [ ] Definir quem lê, em quanto tempo, e como retirar um conteúdo
- [ ] Testar o caminho de uma atualização de correção

**Aceite:** um relato de teste foi recebido, respondido e resolvido em uma atualização.

---

## Fora da v1

Triagem, diagnóstico, gráficos de desenvolvimento, recomendações por IA, fotos, vídeos, chat, vários filhos, assinatura e distribuição institucional. Também ficam para depois a liberação de fr-CA, que depende de revisão nativa, e o catálogo com 40 ou mais brincadeiras.
