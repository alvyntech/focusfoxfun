# Apagar tudo começa por uma marca, e a chave sai antes do banco

Apagar tudo (RF08) mexe em lugares que não têm uma transação em comum: o cofre, a pasta do banco e os arquivos temporários. O sistema pode encerrar o app entre um e outro. Sem a chave e com o banco ainda no disco, a próxima abertura diria que o diário está sem a chave e que nada foi apagado ([ADR 0007](0007-chave-e-abertura-do-banco.md)). Decidimos guardar primeiro uma marca de que a família confirmou, e só tirá-la quando não sobrar nada. Toda abertura do app olha a marca antes de abrir o diário e termina o que faltar. É a solução do Pitoku ([ADR 0009](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0009-apagar-tudo-com-marca.md)).

**A ordem**

| Passo | Se o app fechar logo depois |
|---|---|
| 1. Criar `focusfoxfun.apagando` ao lado do banco | A próxima abertura apaga tudo, sem perguntar de novo |
| 2. Esperar a escrita em andamento e fechar o banco | O mesmo |
| 3. Apagar a chave e conferir que ela saiu do cofre | O arquivo que resta não abre mais. A próxima abertura apaga o resto |
| 4. Apagar o banco e o que mais estiver na pasta dele | A próxima abertura limpa os temporários |
| 5. Esvaziar as pastas de arquivos temporários | A próxima abertura cancela os avisos |
| 6. Cancelar os avisos do piloto, se houver ([ADR 0002](0002-notificacao-local-sem-fcm.md)) | A próxima abertura tira a marca |
| 7. Tirar a marca | Primeiro uso: chave nova e banco vazio |

- Se a marca não puder ser criada, nada é apagado, e a tela diz isso.
- Se um passo falhar, os outros rodam assim mesmo. O app mostra que falta terminar, oferece tentar de novo e não abre um diário novo enquanto a marca existir.
- Cada passo pode rodar de novo quando já não há o que apagar.

A tela de falha usa a mesma rotina para tirar um diário que não abre ([ADR 0007](0007-chave-e-abertura-do-banco.md)). Ela tenta abrir mais uma vez antes do passo 1. Se a família escolheu uma cópia, ela já foi conferida antes de qualquer coisa ser apagada, e entra assim que o banco novo abrir.

**O que conta como tudo**

- A pasta do banco inteira, menos a marca: o banco, o `-journal`, o `-wal`, o `-shm` e `focusfoxfun.preferencias.json`, com o idioma, o tema, o movimento e o texto maior. Depois de cada abertura o app relê as preferências, e a tela volta ao padrão sem reiniciar.
- O cache do app, para onde vão a cópia compartilhada, o resumo em PDF e a exportação em JSON. No iPhone, também a pasta `tmp`, para onde o sistema copia o arquivo escolhido em **Trazer uma cópia**.
- O sistema também escreve nessas pastas temporárias e pode não deixar apagar o que é dele. Isso só conta como falha se sobrar um `.focusfoxfun`, um `.pdf` ou um `focusfoxfun….json`. A exportação legível ([#34](https://github.com/alvyntech/focusfoxfun/issues/34)) usa um nome assim, e o de um arquivo novo também precisa seguir a regra.

**Opções consideradas**

- Apagar o banco antes da chave, sem marca: uma interrupção deixaria a chave e os temporários para trás, sem ninguém saber. E, se o arquivo não saísse, continuaria legível.
- Só esvaziar as tabelas: o arquivo e a chave continuariam no aparelho.
- Guardar a marca no cofre: no iPhone, o cofre pode sobreviver à desinstalação, e a marca apagaria um diário novo depois de reinstalar.
- No Android, `ActivityManager.clearApplicationUserData()`: apaga tudo de uma vez, mas fecha o app, não existe no iPhone e pediria código nativo próprio.

**Consequências**

- As boas-vindas já abrem sobre um banco novo, vazio e com outra chave. Nele não há nada do anterior. Por isso, depois de apagar, a pasta do banco não fica vazia.
- Depois da segunda confirmação não há como voltar, nem fechando o app.
- O que a família já salvou ou enviou para fora do app não é alcançado. A tela avisa.
- Se tudo foi apagado e o banco novo não abre, a tela diz que o apagamento terminou. Isso vale até o app fechar. Depois, sem a marca, o app já não sabe do pedido, e por isso o texto comum diz só que a falha não apagou nada.
- Um dado novo guardado fora dessas pastas precisa de um passo em [`banco.ts`](../../src/data/banco/banco.ts). O lembrete do piloto tem o dele, `cancelarLembrete`.
- No Android, a permissão para o arquivo ou a pasta que a família escolheu pode continuar depois de apagar. Ela não guarda nada do diário. Também ficam itens das bibliotecas sem dado da família, como a chave com que o `expo-secure-store` cifra o próprio cofre.
- O sistema pode guardar imagens das telas para a lista de apps recentes. O app as cobre ([ADR 0007](0007-chave-e-abertura-do-banco.md)). **Ninguém conferiu ainda, em aparelho, o que sobra nas pastas depois de apagar.**
- Apagar um arquivo não sobrescreve o disco. O que sobrar do banco nele está cifrado com uma chave que já não existe.
