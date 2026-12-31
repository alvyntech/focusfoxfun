# Perguntas e respostas sobre a v1

Entrevista de 31/12/2026 sobre o [PRD](../prd-focusfoxfun.md), o [backlog](backlog-v1.md) e o [protótipo](../prototype/README.md). As 32 recomendações foram aceitas. A Q5 e a Q8 receberam um pedido de notificação, resolvido nas Q12 a Q14.

Os termos estão no [glossário](../GLOSSARY.md), e as decisões difíceis de reverter, nos [ADRs](../adr/). O PRD, o backlog e as issues foram atualizados com estas respostas no mesmo dia.

## Rodada 1

### Q1 · O que a validação bloqueia
**Pergunta:** o PRD manda ouvir as famílias antes de desenvolver, mas o marco v0.1 junta entrevistas (#8, #9) e código (#13 a #19). O código espera?

**Resposta:** só espera o que depende das entrevistas: tela inicial, catálogo e textos. A base (projeto, CI, banco, trava de conteúdo) pode começar já.

### Q2 · Mercado da v1
**Pergunta:** #46 publica só no Canadá, mas a tela de Segurança inclui o Brasil. O português é para quem está no Brasil ou para brasileiros em Ontário?

**Resposta:** para brasileiros em Ontário. A v1 sai só na loja do Canadá, e o Brasil fica para depois.

### Q3 · Cifra e backup
**Pergunta:** o PRD não fala em cifra. Adotamos a solução do Pitoku, com SQLCipher, chave só no aparelho e banco fora do backup do sistema (#18)?

**Resposta:** sim. Está no [ADR 0001](../adr/0001-banco-cifrado-fora-do-backup.md). A troca de celular ficou para a Q15.

### Q4 · Conteúdo sem revisão no piloto
**Pergunta:** são 22 itens em 2 idiomas, com dois revisores pagos. Se o dinheiro ou os revisores não bastarem, o que cede?

**Resposta:** o tamanho do catálogo. Nenhum item sem as duas aprovações chega a uma criança, nem no piloto, que pode sair com 6 brincadeiras e 5 microaulas.

### Q5 · Medir o piloto sem telemetria
**Pergunta:** as metas pedem semanas de uso e sessões na quarta semana (#41). De onde vêm esses números?

**Resposta:** de uma pergunta semanal a cada família, por mensagem. Foi pedida uma notificação para ajudar, com o Firebase Cloud Messaging (FCM). Ver Q12 a Q14.

### Q6 · O que conta como sessão
**Pergunta:** no protótipo, abrir Juntos e encerrar sem brincar já conta. Isso afeta a meta do piloto e o aviso de segunda sessão. O que conta?

**Resposta:** só conta com ao menos uma brincadeira feita. Sem nenhuma, a sessão não é guardada.

### Q7 · Juntos no resumo da consulta
**Pergunta:** o protótipo imprime “Sessões Juntos encerradas” e “Brincadeiras feitas”. O PRD só exclui a opinião da família. As contagens ficam?

**Resposta:** não. Podem ser lidas como desempenho da criança e ocupam espaço na página única.

### Q8 · “Como foi para vocês?”
**Pergunta:** a resposta (leve, mais ou menos, difícil) é guardada, mas nenhuma tela a mostra. Fica?

**Resposta:** não fica no fim da sessão. É um dado sensível sem uso. A conversa passa para a mensagem semanal do piloto (Q13).

### Q9 · “Atividade” ou “brincadeira”
**Pergunta:** o app usa as duas palavras para a mesma coisa. Qual fica?

**Resposta:** brincadeira, na tela, no código e nas issues.

### Q10 · “Tarefa” ou “ideia”
**Pergunta:** o que vem de “Vou tentar hoje” aparece como tarefa, ideia e “para tentar hoje”. O fim da sessão também sugere uma “ideia”, e “Fizemos” guarda um histórico que o PRD não pede. Como separar?

**Resposta:** a **ideia de hoje** vem da microaula, é no máximo uma e some à meia-noite. A **ideia para depois** é a sugestão no fim da sessão e não é guardada. “Fizemos” só tira a ideia da tela, sem histórico.

### Q11 · Faixas de 2 a 3 e de 4 a 5 anos
**Pergunta:** hoje as duas não mudam nada, porque as 12 brincadeiras servem a ambas. Mantemos a divisão?

**Resposta:** sim. A revisão pode separar os itens, e a faixa aparece no resumo. O app não pede data de nascimento nem pergunta a idade de novo.

## Rodada 2

### Q12 · FCM ou notificação local
**Pergunta:** a pergunta semanal tem dia e hora previsíveis. Usamos o FCM ou uma notificação agendada pelo próprio app?

**Resposta:** notificação local, com `expo-notifications`. O FCM não entra. Está no [ADR 0002](../adr/0002-notificacao-local-sem-fcm.md).

### Q13 · O que a notificação faz
**Pergunta:** a pergunta “Como foi para vocês?” sai do fim da sessão e passa para a conversa semanal?

**Resposta:** sim. Uma vez por semana, o toque abre uma mensagem pronta (dias de uso, sessões, como foi), que o adulto edita e envia se quiser. O app não guarda a resposta.

### Q14 · Notificação na v1 pública
**Pergunta:** ela fica só no piloto ou continua depois?

**Resposta:** só no piloto, com permissão pedida ao adulto. Lembretes na versão pública ficam para depois da v1.

### Q15 · Trocar de celular
**Pergunta:** com o banco fora do backup, como a família leva o diário?

**Resposta:** com uma cópia cifrada por senha, que o app cria e restaura, pronta antes do piloto. O JSON legível do PRD continua, para quem quer ler tudo.

### Q16 · Québec e francês
**Pergunta:** as lojas liberam por país, não por província. Sair no Canadá inclui o Québec, e o app ainda não terá francês. Como lançar?

**Resposta:** lançar assim, com a política de privacidade também em francês. A exigência legal no Québec entra nas dúvidas para o advogado (#12), antes da publicação.

### Q17 · Regiões em Segurança
**Pergunta:** sem a loja do Brasil, o SAMU ainda faz sentido?

**Resposta:** não. A v1 traz Ontário completo e “Outro lugar”, com um texto geral.

### Q18 · Quem ouvir nas entrevistas
**Pergunta:** o plano antigo previa metade das famílias no Brasil. Quem ouvimos (#8)?

**Resposta:** todas em Ontário: metade de brasileiras recém-chegadas e metade que usa o app em inglês.

### Q19 · Desempate da tela inicial
**Pergunta:** de 8 a 10 famílias dificilmente apontam uma vencedora entre três telas (#9). O que vale se der empate?

**Resposta:** a tela B, com a microaula. Ela serve às três faixas e não começa chamando a criança para a tela.

### Q20 · Perguntas da família
**Pergunta:** hoje são um texto único, uma por linha. O que acontece com elas depois da consulta?

**Resposta:** viram uma lista, com cada pergunta editável e apagável. Ficam até a família apagar, sem marcar como “respondida”.

### Q21 · Sessão perto da meia-noite
**Pergunta:** a qual dia ela pertence?

**Resposta:** ao dia em que começou. O mesmo vale para o aviso de segunda sessão.

### Q22 · Quem é quem
**Pergunta:** os textos alternam família, adulto, cuidador e “quem acompanha”. Quais ficam?

**Resposta:** **adulto** é quem usa o app, **família** é a dona dos registros e **criança** é sobre quem se registra.

## Rodada 3

### Q23 · O que é um dia de uso
**Pergunta:** a mensagem semanal traz esse número, mas a Q5 diz que o app não ganha código de medição. Como contar?

**Resposta:** pelo que já está guardado: um dia em que o adulto escreveu um registro, fez uma sessão ou leu uma microaula. Só abrir o app não conta. Uma semana com um dia assim entra na meta de 50%.

### Q24 · Para onde vai a mensagem semanal
**Pergunta:** e-mail, WhatsApp ou outro?

**Resposta:** e-mail, para um endereço só do piloto. O app abre o programa de e-mail do adulto com o texto pronto, sem apelido nem conteúdo do diário.

### Q25 · Notificação na tela bloqueada
**Pergunta:** outras pessoas podem ver. O que ela diz?

**Resposta:** só “FocusFoxFun: como foi a semana?”, sem criança, diário ou consulta.

### Q26 · Senha da cópia cifrada perdida
**Pergunta:** há recuperação?

**Resposta:** não, nem por nós. A tela avisa antes de criar a cópia.

### Q27 · Restaurar em um app que já tem dados
**Pergunta:** substitui ou junta?

**Resposta:** substitui tudo, depois de mostrar o que há na cópia e pedir confirmação. Juntar os diários de dois adultos fica fora da v1.

### Q28 · Diário à vista de outros
**Pergunta:** o celular passa pela mão da criança e pode ser emprestado. O app precisa de bloqueio?

**Resposta:** sem senha nem biometria na v1. A sessão não mostra abas nem diário, e a imagem do app na lista de recentes fica coberta.

### Q29 · O que cortar quando o resumo não cabe em uma página
**Pergunta:** o protótipo divide o espaço entre contagens, perguntas e registros. Quem tem prioridade?

**Resposta:** as perguntas vêm primeiro e ocupam até meia página. Depois vêm as contagens e os registros mais recentes. O aviso de seleção e o texto completo continuam.

### Q30 · Mudança de faixa
**Pergunta:** o que acontece com as sessões antigas se o adulto trocar para “abaixo de 2”? E quando a criança faz 6 anos?

**Resposta:** as sessões continuam guardadas, mas só aparecem nas exportações. Aos 6 anos nada muda: o app não bloqueia nem avisa.

### Q31 · Do piloto para a v1
**Pergunta:** as famílias do piloto mantêm o diário ao atualizar?

**Resposta:** sim. O identificador do app é o mesmo nas duas versões, então o nome (#11) precisa estar decidido antes do primeiro build do piloto.

### Q32 · Licença do repositório
**Pergunta:** ele é público e não tem licença, então ninguém tem permissão para reutilizar o conteúdo. Fica assim?

**Resposta:** sim, ao menos até o piloto.
