# Enquanto Espero · FocusFoxFun, nome em teste

**PRD de portfólio · 30/12/2026, revisto em 31/12/2026**  
Protótipo em três idiomas · Ontário · en-CA e pt-BR → fr-CA

**Próximo passo** — Comparar as três telas iniciais com famílias e revisar uma brincadeira e uma microaula antes do catálogo. A base do app pode começar em paralelo.

A revisão de 31/12 veio das [perguntas e respostas sobre a v1](drafts/perguntas-v1.md). Os termos estão no [glossário](GLOSSARY.md), e as decisões difíceis de reverter, nos [ADRs](adr/).

## Para quem e para quê

Uma família com uma criança de 0 a 5 anos aguarda uma avaliação ou atendimento. Quer saber o que pode experimentar hoje e chegar à próxima conversa com exemplos que consiga lembrar. O adulto escolhe entre uma microaula, uma sessão de brincadeiras e um registro factual. Qualquer uma das três pode encerrar o uso do dia.

O primeiro mercado é Ontário, incluindo famílias brasileiras recém-chegadas. A v1 sai só nas lojas do Canadá. O Brasil fica para depois. Uma família pode usar a interface em português e querer uma folha em inglês. A região dos contatos de ajuda é uma escolha à parte.

## O que já existe

**FocusFoxFun** é o nome usado para experimentar o design. A demonstração HTML inclui três inícios, perfil, ajustes, brincadeiras, microaulas, diário, resumo, exportação JSON e exclusão. As mudanças vivem na aba. Ao recarregar, a sessão se perde e os arquivos exportados ficam legíveis. Usar apenas exemplos fictícios.

Há 12 brincadeiras e 10 microaulas em cada um dos três idiomas. Os seis arquivos indicam estado de protótipo e nenhum item traz as duas aprovações preenchidas. Tradução disponível no HTML não equivale a revisão editorial. A implementação nativa e a persistência precisam de uma entrega própria.

## Dois caminhos para testar

1. **Adulto com bebê.** Selecionar a faixa abaixo de 2 anos. Ler uma microaula, escolher **Só li** e salvar um **Momento bom**. Confirmar que o início não solicita participação da criança na tela. Acrescentar uma pergunta ao resumo.
2. **Adulto e criança de 3 anos.** Conferir as propostas de **Juntos**, escolher “Uma torre a dois”, fazer uma brincadeira, pular outra e encerrar. A família pode continuar com objetos de casa ou parar ali. Depois, o adulto revê o diário e escolhe o idioma do resumo sem traduzir as próprias palavras.

## Requisitos e critérios de aceite

| ID | O que entregar | Como aceitar |
|---|---|---|
| RF01 | Entrada sem conta, apelido opcional e faixas abaixo de 2, 2–3 ou 4–5 anos | Trocar de faixa sem apagar registros. Abaixo de 2, ocultar Juntos e impedir reentrada pelo histórico, por link e pela retomada de sessão. Manter diário, ajuda e microaulas para o adulto. As sessões antigas continuam guardadas e só aparecem nas exportações. Não pedir data de nascimento nem bloquear aos 6 anos. |
| RF02 | Início com uma ação fácil de encontrar | Comparar A, que abre com brincadeiras, B, com microaula, e C, com diário. Alternar a ordem no teste. Escolher pela proporção de adultos que completam a primeira ação sem ajuda, observando as faixas separadamente. Em caso de empate ou amostra insuficiente, fica a B. |
| RF03 | Juntos com 12 brincadeiras em grupos de três | Preparação pelo adulto, convite curto, indicação de etapa, pular e parar sempre acessíveis. Terminar após a terceira brincadeira, com uma ideia para depois, opcional e longe da tela. Guardar a sessão só com ao menos uma brincadeira feita, no dia em que começou, sem perguntar como foi. Esconder as abas e o diário durante a sessão. Sem reprodução automática ou prêmio por continuar. |
| RF04 | Dez microaulas com três passos | **Vou tentar hoje** substitui a ideia de hoje. **Só li** fecha sem criar obrigação. A ideia some à meia-noite, e **Fizemos** só a tira da tela, sem histórico. |
| RF05 | Diário em dois toques | Abrir um tema e salvar em até 10 s. Oferecer Sono, Alimentação, Banheiro, Momento difícil e Momento bom. Detalhes são opcionais. Editar e apagar atualizam a prévia. |
| RF06 | Uma página para a consulta | Incluir hoje e os 13 dias anteriores, contagens factuais dos registros e perguntas da família. Excluir sessões e brincadeiras. As perguntas vêm primeiro, em até meia página, e ficam na lista até a família apagar. Um registro de 14 dias atrás fica fora. Avisar quando houver seleção, oferecer texto integral e preservar caracteres do idioma original. |
| RF07 | Ajuda fixa por região | Oferecer Ontário e “Outro lugar”, com um texto geral. Mostrar fonte, data e contato local mesmo sem rede, com links externos por ação do adulto. Trocar o idioma não altera a região. Nenhuma nota do diário dispara alerta ou recomenda conduta. |
| RF08 | Controle dos dados e conforto | Exportar por ação explícita, avisar que o arquivo pode ser lido e apagar em dois passos. Ao cancelar, tudo permanece. Criar e restaurar uma cópia cifrada por senha, sem recuperação da senha. Restaurar substitui tudo, depois de confirmar. Cobrir a imagem do app na lista de recentes. Usar som desligado, fonte ampliável, redução de movimento e alvos infantis de pelo menos 2 cm. |
| RF09 | Conteúdo revisável | Cada item tem versão, faixa, idioma, revisão profissional, revisão por pessoa autista e data. Impedir que rascunho ou tradução sem revisão entre no pacote do piloto ou no público. Uma mudança de conteúdo reabre a revisão daquela versão. |

## Entregas e limites

**Piloto.** App Expo e React Native com SQLite local, cifrado e fora do backup do sistema. O catálogo pode cair até 6 brincadeiras e 5 microaulas se faltar revisão. A atualização para a v1 mantém o diário. Preservar perfil, ajustes, sessões, brincadeira da vez, diário e perguntas ao fechar ou atualizar. Empacotar conteúdos versionados e gerar PDF no aparelho. Não enviar texto pessoal para tradução, análise ou telemetria. Prever aviso neutro ao adulto na segunda sessão do dia. Uma notificação local por semana, só no piloto, abre um e-mail que o adulto edita e envia se quiser. O tempo em tela não é objetivo de crescimento.

**Idiomas.** O primeiro pacote planejado cobre pt-BR e en-CA. O protótipo antecipa fr-CA e escolha de idioma do documento. Preservar a separação técnica e só liberar cada variante após revisão nativa. A política de privacidade sai também em francês, e a exigência legal no Québec precisa de resposta jurídica antes da publicação. Conferir contatos por território antes de cada distribuição.

**Fora do piloto.** Triagem, diagnóstico, gráficos de desenvolvimento, recomendações por IA, fotos, vídeos, chat, vários filhos, junção de diários de dois adultos, bloqueio por senha ou biometria, lembretes na versão pública, assinatura e distribuição institucional. Um catálogo com 40 ou mais brincadeiras e 30 ou mais microaulas só se justifica depois que as famílias conseguirem usar o conjunto inicial.

## Validação e decisão

- **Antes de fechar tela inicial, catálogo e textos.** Ouvir 8 a 10 famílias em Ontário, metade de brasileiras recém-chegadas e metade que usa o app em inglês, e 3 a 5 profissionais, com revisão remunerada por adultos autistas. Comparar as telas com dados fictícios. Perguntar “O que você faria hoje?” e “O que levaria para a consulta?”. Rever qualquer conteúdo entendido como teste da criança.
- **Piloto de quatro semanas.** Com 10 a 15 famílias, buscar pelo menos 50% usando em três semanas distintas. Conta a semana com ao menos um dia de registro escrito, sessão ou microaula lida, informada pela família por e-mail. Para as faixas com Juntos, observar à parte quantas famílias fizeram duas sessões na quarta semana. Não penalizar quem usa apenas o diário. Entrevistar no início e no fim, sem recolher o diário.
- **Utilidade.** Perguntar aos profissionais que viram o resumo se poupou tempo. Meta de 70% de “sim” ou “em parte”. Registrar quantas famílias tiveram consulta no período. Se nenhuma levou a folha, o resultado ainda é inconclusivo.
- **Interromper ou reduzir.** Retirar conteúdo contestado até revisão. Se o diário e o resumo forem úteis e Juntos exigir direção constante, testar uma edição só para adultos antes de financiar mais arte. A referência de 380 h de construção e 60–100 h de validação é anterior ao protótipo atual.
- **Distribuição.** Avaliar indicação por centros de primeira infância e associações. Só testar plano familiar ou licenças por organização após comprovar utilidade, sem repassar registros individuais a parceiros.

## Fontes e limites da revisão

A demonstração mais recente está em [`docs/prototype/`](prototype/README.md). Ler `README.md`, `src/idiomas.js`, `src/resumo.js`, os seis JSON em `conteudo/` e `materiais/exemplo-consulta.pdf`. O recorte considera o PRD de 25/12 e o demonstrador mais recente.

As metas são critérios para testar a proposta. A revisão documental não atesta uso real, conformidade ou publicação.
