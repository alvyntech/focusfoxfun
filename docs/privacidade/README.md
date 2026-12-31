# Privacidade

O que as regras pedem ao FocusFoxFun e o que ainda precisa de advogado.

| Documento | O que tem |
|---|---|
| [Obrigações e enquadramento](obrigacoes.md) | Regras do Canadá, de Ontário, do Québec e das lojas, com fonte e data |
| [Dúvidas para o advogado](duvidas-juridicas.md) | O que não conseguimos responder, com responsável e situação |
| [Permissões do Android](permissoes-do-android.md) | O que o app pede ao sistema, o que foi retirado e por quê |
| Política de privacidade: [pt-BR](politica-de-privacidade.md), [en-CA](privacy-policy.en-CA.md), [fr-CA](politique-de-confidentialite.fr-CA.md) | O texto para as famílias. **Rascunho, não publicado** |
| Termo do piloto: [pt-BR](termo-do-piloto.md), [en-CA](pilot-agreement.en-CA.md) | O que o piloto pergunta, o que não recolhe e como sair. **Rascunho, não use** |
| [ADR 0003](../adr/0003-registrar-sem-interpretar.md) | Por que o app registra e não interpreta |

Nada aqui é parecer jurídico, e nenhum advogado revisou estes textos.

## Manter a política fiel ao app

A política sai do código, e não do plano. [`tests/privacidade.test.ts`](../../tests/privacidade.test.ts) acusa:

- uma tabela, coluna ou preferência que as três versões não descrevem;
- um arquivo novo que usa a rede, abre um endereço, compartilha, copia ou salva fora do app.

O teste não entende o texto. Mudou o que o app guarda ou envia, releia as três versões e o termo no mesmo pull request. As outras frases vêm dos ADRs [0007](../adr/0007-chave-e-abertura-do-banco.md), [0009](../adr/0009-formato-da-copia-cifrada.md) e [0010](../adr/0010-apagar-tudo-com-marca.md).

O que a política diz do TestFlight e do teste do Google Play vem da [página do TestFlight](https://testflight.apple.com/) e da ajuda do Google Play sobre [listas](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) e [dados compartilhados](https://support.google.com/googleplay/answer/7003180?hl=en), lidas em 31/12/2026.

## Antes de publicar

- [ ] Preencher os colchetes: razão social, responsável pela privacidade, contatos, prazos, onde as mensagens ficam e quem as lê
- [ ] Revisão jurídica dos cinco textos, com as [dúvidas](duvidas-juridicas.md) D1, D2, D5, D6, D9, D10 e D11
- [ ] Revisão nativa em inglês e em francês
- [ ] Conferir em aparelho o que “Só na versão do piloto” e o termo dizem do lembrete, inclusive o cancelamento em **Apagar tudo**. Os textos já seguem o código da [#49](https://github.com/alvyntech/focusfoxfun/issues/49)
- [ ] Conferir em aparelho o que os textos dizem de backup, arquivos temporários, lista de recentes e apagar tudo
- [ ] Conferir as permissões do Android no pacote final: só devem ficar as de [Permissões do Android](permissoes-do-android.md)
- [ ] Fazer a avaliação de impacto
- [ ] Tirar os avisos de rascunho, publicar em uma página que abra antes da instalação e pôr o endereço nas fichas das lojas ([#45](https://github.com/alvyntech/focusfoxfun/issues/45)) e no app
