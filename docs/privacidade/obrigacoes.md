# Obrigações e enquadramento

Fontes consultadas em **31/12/2026**. **Fato** é o que a fonte diz. **Leitura nossa** é interpretação de quem não é advogado. As dúvidas (D1, D2…) estão em [outro arquivo](duvidas-juridicas.md).

O app ainda está em construção. As leituras partem do que o [PRD](../prd-focusfoxfun.md) prevê: sem conta, sem servidor, sem telemetria e com o diário cifrado no aparelho. Se isso mudar, elas caem.

## Resumo

| Regra | Aplica-se? (leitura nossa) | Dúvida |
|---|---|---|
| PIPEDA, federal | Provavelmente sim ao que chega até nós, como os e-mails do piloto. Incerto para o diário que fica no aparelho | D1 |
| Código de privacidade infantil do OPC | Vamos segui-lo como referência, mesmo com a dúvida acima | D1, D2 |
| Bill C-36, reforma federal | Ainda não é lei | D3 |
| PHIPA, saúde em Ontário | Provavelmente não | D4 |
| Lei 25, Québec | Possível, porque a loja do Canadá inclui o Québec | D5 |
| Carta da Língua Francesa, Québec | Possível, pelo mesmo motivo | D6 |
| Dispositivo médico, Health Canada | Provavelmente não, enquanto valer o [ADR 0003](../adr/0003-registrar-sem-interpretar.md) | D7 |

## Canadá

### PIPEDA

**Fato**

- Vale para organizações privadas que coletam, usam ou divulgam informações pessoais em atividade comercial. Não cobre o uso estritamente pessoal feito por um indivíduo. [OPC, resumo da PIPEDA](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/pipeda_brief/) (01/05/2024)
- Em um caso sobre o app de busca do Google, o OPC distinguiu o processamento feito no aparelho, em nome da pessoa, do envio de dados para uso da empresa. [Conclusão 2014-008](https://www.priv.gc.ca/en/opc-actions-and-decisions/investigations/investigations-into-businesses/2014/pipeda-2014-008/) (09/12/2014)
- Quem tem dados sob seu controle deve avisar o OPC e as pessoas afetadas quando um incidente traz risco real de dano significativo, e registrar todos os incidentes. [OPC, incidentes](https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/privacy-breaches-at-your-business/gd_pb_201810/)

**Leitura nossa**

- O diário que nunca sai do aparelho pode não ser “coletado” por nós. O caso de 2014 ajuda, mas não decide: o OPC não analisou um app sem servidor.
- O e-mail semanal do piloto e as mensagens de suporte chegam até nós. Para eles, precisamos de finalidade clara, consentimento, prazo de guarda, forma de apagar e um plano para incidentes.

### Crianças

**Fato**

- O OPC publicou em 20/10/2026 o [Código de Privacidade Infantil](https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/protection-of-children-for-businesses/childrens-privacy-code/children-code-final-report-2026/). É orientação sobre como aplicar a PIPEDA, não uma lei nova.
- Alcança serviços on-line, inclusive apps, dirigidos a crianças ou com acesso provável por elas, de organizações sujeitas à PIPEDA. Personagens e linguagem infantis são indícios de serviço dirigido a crianças.
- Abaixo de 13 anos, o consentimento é dos pais ou tutores, salvo em casos excepcionais. Para 0 a 5 anos, a tabela não pede aviso à própria criança.
- Espera coleta mínima, a maior privacidade como padrão, correção, exclusão e nenhum perfil da criança. Incentiva uma avaliação de impacto antes do lançamento.

**Leitura nossa**

- Juntos é usado pela criança ao lado do adulto, então o código serve de referência mesmo que o adulto seja o usuário.
- O desenho previsto combina com ele: apelido opcional, sem data de nascimento, sem localização, com edição e exclusão.
- Falta a avaliação de impacto. O modelo do Pitoku pode ser adaptado quando o banco e as telas existirem.
- “Adulto”, no [glossário](../GLOSSARY.md), pode não ser quem tem a guarda. Isso pesa no consentimento do piloto (D2).

### Reforma federal

**Fato**

- O [Bill C-36](https://www.parl.ca/legisinfo/en/bill/45-1/c-36) foi apresentado em 15/06/2026 e está em segunda leitura na Câmara dos Comuns. O último debate listado é de 30/11/2026. Ainda não passou por comissão nem pelo Senado.
- O [texto da primeira leitura](https://www.parl.ca/DocumentViewer/en/45-1/bill/C-36/first-reading) cita a informação de uma criança (menos de 18 anos) na definição de dado sensível e permite que pais ou tutores exerçam os direitos dela. A maior parte só valeria em data fixada por decreto.

**Leitura nossa:** a PIPEDA continua sendo a regra. Conferir o projeto de novo antes do piloto e da publicação.

## Ontário: PHIPA

**Fato**

- A lei cobre a coleta de informação de saúde por um *health information custodian*, o uso e a divulgação por ele ou por quem recebeu a informação dele, e o número do cartão de saúde em qualquer mão (art. 7). *Custodians* são, por exemplo, profissionais de saúde e hospitais (art. 3). [PHIPA](https://www.ontario.ca/laws/statute/04p03), consolidação desde 10/12/2026
- O art. 54.1 cria regras para *consumer electronic service providers*, que oferecem serviços eletrônicos para a pessoa gerir os próprios registros de saúde. Está marcado como **ainda não em vigor**.

**Leitura nossa**

- Não somos *custodian* nem recebemos dados de um. A PHIPA provavelmente não se aplica a nós. O profissional que recebe o resumo passa a cuidar da sua cópia pelas regras dele.
- O app não deve pedir o número do cartão de saúde.
- O art. 54.1 pode nos alcançar se entrar em vigor (D4).

## Québec

A Apple e o Google liberam apps por país. Sair no Canadá inclui o Québec ([Q16](../drafts/perguntas-v1.md#q16--québec-e-francês)).

### Lei 25

**Fato**

- Uma organização de fora do Québec está sujeita à lei do setor privado se trata informações pessoais nas atividades da sua empresa no Québec. [CAI, campo de aplicação](https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/champ-application-loi_entreprises)
- Entre as [mudanças da Lei 25](https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25): política em termos simples; consentimento separado por finalidade; a maior privacidade como padrão; avaliação de impacto em projetos de sistemas e antes de enviar dados para fora do Québec; aviso e registro de incidentes; e consentimento dos pais ou do tutor para coletar dados da própria criança abaixo de 14 anos, salvo benefício manifesto dela.

**Leitura nossa:** vale a mesma divisão da PIPEDA. O diário no aparelho é a parte incerta, e as mensagens que recebemos são a parte provável. O piloto é só em Ontário, então a dúvida pesa na publicação.

### Francês

**Fato**

- A Carta da Língua Francesa vale para toda empresa que exerce atividades no Québec. Ela deve oferecer em francês todo software, “à moins qu’il n’en existe aucune version française”, além de sites, publicidade, instruções e contratos de consumo. [Governo do Québec](https://www.quebec.ca/culture/langue-francaise/exercer-droits-langue-francaise/obligations)

**Leitura nossa**

- A exceção pode cobrir um app que ainda não tem versão em francês. Não sabemos se o conteúdo em fr-CA já escrito, mas não liberado, conta como versão existente.
- Mesmo com a exceção, a ficha da loja, a política e o suporte podem precisar de francês. Só a política está prevista.

## Health Canada

**Fato**

- Software é dispositivo médico quando tem uma finalidade médica, como diagnosticar, tratar, mitigar ou prevenir uma doença, e a cumpre sem fazer parte de um equipamento. O modo como o produto é apresentado também conta. [Guia de SaMD](https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices/application-information/guidance-documents/software-medical-device-guidance-document.html), em vigor desde 18/12/2019
- O [documento de exemplos](https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices/application-information/guidance-documents/software-medical-device-guidance/examples.html) (revisto em 15/11/2022) deixa de fora ferramentas simples para o paciente organizar e acompanhar informações de saúde, inclusive a rotina diária e o estado emocional, e compartilhá-las com um profissional. Elas não dão alertas nem recomendações para mudar um tratamento prescrito. O texto fala de pacientes com uma condição ou doença crônica e de um plano de cuidado.
- O exemplo 1 é o mais próximo do FocusFoxFun: o paciente digita os registros e os compartilha com o profissional. A conclusão é que não é dispositivo médico, porque não há finalidade médica. O exemplo 2 só acrescenta uma análise que prevê o risco de diabetes, e passa a cumprir o critério de finalidade médica.
- Para ficar de fora, o software com finalidade médica precisa cumprir os quatro critérios de exclusão do guia (seção 2.2), e outros fatores podem pesar.
- Não encontramos exemplo sobre autismo ou desenvolvimento infantil.

**Comparação com o app previsto**

| O que o app faz | Leitura nossa |
|---|---|
| Diário digitado pelo adulto e contagens | Próximo do exemplo excluído, embora a criança ainda espere avaliação e não tenha plano de cuidado |
| Resumo de uma página para a consulta | Próximo do exemplo excluído, que prevê compartilhar com o profissional |
| Contatos de ajuda por região | Texto fixo, sem relação com o diário |
| Brincadeiras e microaulas | Conteúdo geral. O risco está em prometer efeito sobre o desenvolvimento ou o autismo |
| Triagem, pontuação, alerta ou recomendação | Não existem e estão vedados pelo ADR 0003 |

**Leitura nossa:** provavelmente não é dispositivo médico. Isso vem do guia geral. Não consultamos a Health Canada sobre o FocusFoxFun.

## Lojas

**Fato: Apple** ([diretrizes de revisão](https://developer.apple.com/app-store/review/guidelines/))

- Política de privacidade na ficha e no app, mesmo para dizer que nada é coletado (5.1.1).
- App de saúde não pode guardar informação pessoal de saúde no iCloud (5.1.3). Deve lembrar de consultar um médico antes de decisões médicas (1.4.1).
- Termos como “For Kids” e “For Children” são reservados à categoria Kids (2.3.8). Nela, links externos ficam atrás de uma barreira para adultos (1.3).
- Pesquisa em saúde com pessoas exige consentimento e comitê de ética independente (5.1.3).

**Fato: Google Play**

- Todo app publicado preenche a [declaração de apps de saúde](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en), inclusive em teste fechado. “Sleep Management” é uma das categorias.
- App de saúde que não é dispositivo médico traz na descrição o aviso “not a medical device and does not diagnose, treat, cure, or prevent any medical condition”. Precisa também de política em página pública, sem PDF nem bloqueio por região. [Política de saúde](https://support.google.com/googleplay/android-developer/answer/16679511?hl=en)
- Se crianças fizerem parte do público declarado, valem as [regras para famílias](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en).

**Leitura nossa**

- Declarar as funções de saúde com franqueza e usar o aviso do Google nas duas lojas.
- Não usar a categoria Kids nem termos como “para crianças” no nome, no subtítulo, nas imagens ou na descrição. O público principal é o adulto.
- No Google Play, falta decidir se a faixa “5 anos ou menos” entra no público, porque a criança participa de Juntos (D8).
- A cópia cifrada sai por ação da família, que pode escolher o iCloud Drive. O app não deve enviá-la para lá sozinho (D8).

## O que isso muda nas próximas issues

| Issue | O que levar |
|---|---|
| [#30](https://github.com/alvyntech/focusfoxfun/issues/30), [#31](https://github.com/alvyntech/focusfoxfun/issues/31) | O resumo só lista e conta |
| [#40](https://github.com/alvyntech/focusfoxfun/issues/40) | Finalidade, prazo, exclusão e incidentes para os e-mails do piloto; quem pode consentir; avaliação de impacto |
| [#45](https://github.com/alvyntech/focusfoxfun/issues/45) | Declaração de saúde, aviso de que não é dispositivo médico, público-alvo e textos sem promessa clínica |
| [#46](https://github.com/alvyntech/focusfoxfun/issues/46) | Só publicar com D5 e D6 respondidas e o C-36 conferido de novo |
| [#47](https://github.com/alvyntech/focusfoxfun/issues/47) | O suporte não pede o diário nem dados da criança |

## Limites desta pesquisa

- Os sites Justice Laws e LégisQuébec recusaram o acesso automático. Os textos da PIPEDA, da lei do setor privado do Québec e da Carta não foram lidos na íntegra: usamos as páginas do OPC, da CAI e do governo do Québec.
- Não pesquisamos jurisprudência nem as leis de outras províncias, embora a loja também as alcance (D5).
