# Guia de revisão do conteúdo

Como uma brincadeira ou microaula passa de rascunho a **item revisado**, na definição do [glossário](../GLOSSARY.md) e no requisito RF09 do [PRD](../prd-focusfoxfun.md).

**Situação em 31/12/2026:** proposta, ainda não testada. Ninguém foi contratado e nenhum item foi aprovado. O guia precisa ser corrigido depois da revisão dos dois itens do [dossiê-modelo](dossie-modelo.md), com o que mudar na prática.

O PRD e o glossário já decidiram: duas aprovações por item e por idioma, revisão paga e nova revisão quando o texto muda. O resto deste guia é proposta. O que depende do responsável pelo projeto está em [Decisões em aberto](#decisões-em-aberto).

## Quem revisa

Cada versão, em cada idioma, precisa de duas aprovações, dadas por **duas pessoas diferentes**.

| Papel | Quem procurar | Como conferir |
|---|---|---|
| **Profissional** | Fonoaudiólogo, terapeuta ocupacional ou educador da primeira infância, com prática com crianças de 0 a 5 anos, inclusive autistas | Registro ativo. Em Ontário: [CASLPO](https://publicregister.caslpo.com/) (fonoaudiologia), [COTO](https://www.coto.org/public/finding-an-occupational-therapist/) (terapia ocupacional) ou [College of ECE](https://www.college-ece.ca/) (educação infantil). No Brasil, o conselho da profissão |
| **Pessoa autista** | Adulto autista, de preferência com experiência em ler ou comentar textos para famílias | Basta a pessoa se declarar autista. Não pedir laudo |

- Quem revisa precisa ler com fluência o idioma que aprova. Uma pessoa bilíngue pode aprovar os dois, em separado.
- Quem escreveu o item não o aprova.
- Um profissional autista pode ocupar qualquer um dos papéis, mas não os dois no mesmo item.
- Ao menos uma das duas pessoas deve ter o idioma como língua materna. Se nenhuma tiver, uma terceira faz a leitura nativa, que não substitui as aprovações.
- Antes de começar, cada pessoa conta se tem interesse no resultado, como vender um método ou curso citado no texto.

## Pagamento

- As duas revisões são pagas, com valor e prazo combinados por escrito antes do início.
- Contar todo o tempo: leitura, conversa, segunda rodada e nova revisão.
- **O pagamento não depende da aprovação.** Reprovar também é o trabalho.
- O profissional apresenta o preço dele. Para a pessoa autista, um ponto de partida é a tabela do Instituto de Genética do CIHR, órgão canadense de pesquisa em saúde: **40 dólares canadenses por hora** de trabalho independente em atividade pontual. É uma referência para pacientes e cuidadores parceiros, não uma tarifa para revisão de textos. Se a pessoa cobra mais como consultora, vale o preço dela.
- Avisar que o valor costuma ser renda tributável e pode afetar um benefício por deficiência. A pessoa decide depois de se informar.

Fonte: [CIHR, Patient Partner Compensation Guidelines](https://cihr-irsc.gc.ca/e/53261.html), consultada em 31/12/2026.

## O que cada pessoa olha

| Profissional | Pessoa autista |
|---|---|
| A proposta é segura e cabe na faixa etária? | O texto respeita o jeito da criança de brincar, se comunicar e parar? |
| O adulto entende o que fazer sem formação na área? | Alguma frase trata um traço autista como erro a corrigir? |
| Algo pode ser lido como teste, tratamento ou orientação clínica? | Há pressão por fala, contato visual, imitação ou resposta? |
| O texto promete um resultado? | Som, toque, movimento ou surpresa podem incomodar? A saída está clara? |

As duas pessoas podem comentar tudo. A tabela só diz onde cada olhar é indispensável.

## Critérios de aprovação

O item só é aprovado se todas as respostas forem “sim”:

1. É seguro para as faixas indicadas, com o adulto por perto.
2. Observar, recusar, mudar a proposta e parar são aceitos, sem cobrança.
3. Não mede, compara nem corrige a criança.
4. Não promete resultado nem sugere diagnóstico ou tratamento.
5. Não supõe que a criança fala nem que é autista.
6. O adulto entende na primeira leitura e consegue fazer com o que tem em casa.
7. Usa os termos do [glossário](../GLOSSARY.md).
8. Soa natural no idioma e propõe o mesmo que a versão no outro idioma.

## Passo a passo

1. **Preparar o dossiê.** `npm run conteudo:dossie` monta o [dossiê](dossie.md) com todos os itens, no formato do [modelo](dossie-modelo.md): identificação, texto exato nos dois idiomas lado a lado, como aparece na tela, perguntas pontuais e aprovações em branco. Anotar a versão. O texto fica congelado durante a rodada.
2. **Combinar o trabalho.** Papel, idioma, pagamento, prazo e forma de resposta: por escrito, em chamada ou as duas. Perguntar do que a pessoa precisa para trabalhar bem.
3. **Enviar o material.** O dossiê, este guia e o [protótipo](../prototype/README.md). Lembrar que não se testa o item com crianças nesta etapa e que não se enviam relatos sobre crianças reais.
4. **Receber as respostas em separado.** Uma pessoa não vê os comentários da outra antes de responder. Cada comentário é **impede a aprovação** ou **sugestão**.
5. **Ajustar o texto.** Responder a cada comentário com o que mudou ou por que não mudou. Se um idioma mudar, conferir o outro.
6. **Fazer a segunda rodada.** As duas pessoas leem o texto final inteiro, mesmo que só uma tenha pedido mudança.
7. **Registrar.** Preencher as aprovações como descrito abaixo e abrir um PR. Quem confere o PR compara o texto aprovado com o do arquivo, letra por letra.
8. **Melhorar o guia.** Anotar o que confundiu, demorou ou faltou.

## Como registrar a aprovação

A resposta precisa ser escrita e citar item, idioma e versão. Por exemplo: “Aprovo *Uma torre a dois*, pt-BR, versão X”. Silêncio, “parece bom” ou aprovação com ressalva não contam.

Nos arquivos de [`src/conteudo/`](../../src/conteudo/README.md), cada item de cada idioma traz `revisoes.profissional` e `revisoes.pessoaAutista`, as duas vazias (`null`). Cada aprovação tem três campos:

| Campo | O que registrar |
|---|---|
| `por` | O código de quem aprovou. As duas aprovações precisam ser de pessoas diferentes |
| `data` | O dia da resposta, em `AAAA-MM-DD` |
| `impressao` | A impressão digital do texto que a pessoa leu, dada por `npm run conteudo:impressao -- <id> <idioma>` |

- **O repositório é público.** Usar um código, como `P1` ou `A1`. O nome só entra se a pessoa pedir ou autorizar por escrito, porque `pessoaAutista` revela que ela é autista.
- A ligação entre código e nome, os contatos, o contrato e as respostas originais ficam fora do repositório, com o responsável pelo projeto.
- Nunca preencher um campo antes da resposta escrita, nem “para o build passar”.

O build do piloto e o público param se um item não tiver as duas aprovações ou se ele mudou depois delas ([ADR 0008](../adr/0008-trava-de-conteudo.md)). A trava confere se a aprovação foi registrada, não se ela aconteceu. Isso continua a cargo de quem confere o PR.

## Quando a revisão reabre

| O que mudou | O que fazer |
|---|---|
| Qualquer texto do item, mesmo uma vírgula, inclusive as palavras do quadro | Nova versão naquele idioma, com as duas revisões de volta a `null` e as duas aprovações de novo |
| A faixa etária | O mesmo, em todos os idiomas |
| O texto de um só idioma | Conferir se o outro ainda propõe a mesma coisa. Se precisar mudar, ele também reabre |
| O desenho, o som ou o que acontece ao tocar | Mostrar às duas pessoas. Reabre se mudar o que a criança vive na brincadeira |
| Uma família ou um profissional contestou o item | Retirar do pacote até a nova revisão |

Para uma correção pequena, a nova revisão pode ser só a leitura do trecho alterado dentro do texto completo.

## Quando os revisores discordam

1. O item fica como rascunho. Não há voto de desempate, e uma aprovação não vale mais que a outra.
2. Cada pessoa explica o que impede a aprovação e o que resolveria.
3. Quem edita propõe um texto que atenda às duas, ou marca uma conversa, se ambas quiserem.
4. Se a dúvida for de segurança, vale a opção mais cautelosa. Se for de respeito à criança autista, a objeção da pessoa autista não é derrubada por argumento técnico.
5. Sem acordo depois da segunda rodada, o item sai do pacote. O piloto pode ter só 6 brincadeiras e 5 microaulas. Cada faixa que tem Juntos precisa de ao menos 3 brincadeiras, e toda faixa, de ao menos 1 microaula.

Trocar de revisor para conseguir um “sim” não é uma saída. Se alguém precisar ser substituído por outro motivo, a pessoa nova recebe as objeções já feitas.

## Decisões em aberto

- [ ] Orçamento e valor de cada revisão.
- [ ] Quem contratar, em cada papel e idioma.
- [ ] Quem guarda contratos, respostas e a lista de códigos.
- [ ] Se os revisores querem crédito público no app ou no repositório.
