# Como chegam os relatos de erro

O FocusFoxFun não manda relatório de erro nem dado de uso, no piloto nem depois. Ficamos sabendo de um problema quando alguém conta.

| Caminho | O que chega | Quem escolhe |
|---|---|---|
| E-mail do piloto | O que a família escrever | A família |
| Comentário no TestFlight | O texto, a captura se a pessoa anexar e o modelo do aparelho | A família, a cada vez |
| Falha no TestFlight | O relatório técnico da falha | A família, quando o iPhone pergunta |
| Comentário no Google Play | O texto e uma nota | A família |
| [Android vitals](https://support.google.com/googleplay/android-developer/answer/9859174) | Falhas e travamentos | Quem deixou o Android compartilhar dados de uso e diagnóstico |

O endereço do piloto ainda não existe. É o mesmo da mensagem semanal.

## O que as lojas mostram sem passar pelo app

Não é telemetria do FocusFoxFun, mas a família precisa saber. Os rascunhos da [política](../privacidade/politica-de-privacidade.md) e do [termo](../privacidade/termo-do-piloto.md) contam, e falta a revisão do advogado ([#40](https://github.com/alvyntech/focusfoxfun/issues/40)):

- **Apple:** quem entra pelo link público aparece sem nome nem e-mail, com a [data de instalação, o número de sessões e o de falhas](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/). Ao testar um app, a pessoa também aceita as regras do TestFlight.
- **Google:** nós vemos o e-mail de quem está na lista. O Google [compartilha com quem fez o app dados do aparelho e de uso](https://support.google.com/googleplay/answer/7003180) de quem participa de um teste.

**Não usamos esses números para medir o piloto.** O que conta é a mensagem que a família manda.

## O que pedir

Copie na resposta, no idioma da família:

> Obrigado por contar. Para achar o problema, ajuda saber: o que você tocou, o que esperava, o que apareceu, e se acontece de novo. Diga também o aparelho e a versão do sistema. **Não mande captura de tela com o diário nem o nome da criança.** Não precisamos deles.

> Thanks for telling us. To find the problem, it helps to know: what you tapped, what you expected, what you saw, and if it happens again. Please also tell us your device and system version. **Please don’t send a screenshot that shows the journal, or your child’s name.** We don’t need them.

Nunca peça a cópia cifrada, a senha, a exportação nem o resumo.

## O que fazer com um relato

1. Responda em até dois dias úteis, mesmo sem solução. **Prazo proposto: confirme com quem vai atender.**
2. Se veio com dado da criança ou do diário, apague a mensagem e o anexo, avise a família e peça de novo sem isso.
3. Repita o problema com dados fictícios.
4. Abra uma issue só com o passo, o aparelho, o sistema e a versão. Sem nome, sem e-mail, sem frase da família e sem código que ligue a ela: o repositório é público.
5. Avise a família quando sair a correção.

| Situação | O que fazer |
|---|---|
| O diário sumiu ou não abre | Trate primeiro. Peça que **não desinstale** o app nem escolha **Começar de novo**. Pare de convidar famílias até entender |
| Apareceu dado de outra pessoa, ou algo saiu do aparelho sem a família mandar | Pare o piloto e siga o plano de incidentes da #40, que ainda não existe |
| O app fecha ou uma tela não funciona | Issue, e correção na próxima versão |
| Texto confuso ou que incomodou | Issue, e aviso a quem revisa o conteúdo |
| Dúvida de saúde ou pedido de ajuda | Não somos serviço de saúde. Indique a tela **Segurança** do app e, em emergência, 911 |

## O que falta decidir

- [ ] Criar o endereço do piloto e escolher quem lê
- [ ] Prazo para apagar as mensagens, com o advogado
- [ ] O plano para incidentes de privacidade
