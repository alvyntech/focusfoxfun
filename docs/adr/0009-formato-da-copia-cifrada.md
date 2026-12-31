# A cópia usa scrypt e AES-GCM, em um arquivo próprio com versão

A cópia cifrada (RF08) sai do aparelho, passa por mensagens e nuvens que não controlamos e precisa abrir daqui a anos, no outro sistema. Quem conseguir o arquivo pode testar senhas sem limite. Decidimos usar `react-native-quick-crypto` para derivar a chave da senha com scrypt e cifrar com AES-256-GCM, em um arquivo `.focusfoxfun` com formato próprio e versão. É a solução do Pitoku ([ADR 0008](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0008-formato-da-copia-cifrada.md)), com outra marca e outro conteúdo. Não escrevemos nenhuma conta de cifra: o app só junta peças prontas.

**A biblioteca**

- Traz o OpenSSL no app. iPhone e Android rodam o mesmo código, o que diminui o risco de uma cópia não abrir no outro sistema.
- A interface é a do `node:crypto`. Os testes usam o próprio Node, também com OpenSSL, sem simular a cifra.
- A derivação roda fora da linha do JavaScript, e a tela continua respondendo.
- O React Native 0.88 pede o `react-native-nitro-modules` 0.36 ou mais novo. Ficamos na 0.36, a que a biblioteca usa no próprio desenvolvimento, e não na 0.37, que o `expo install` escolhe.

**O arquivo `.focusfoxfun`, formato 1**

| Posição | Bytes | O que é |
|---|---|---|
| 0 | 6 | `FOXFUN` |
| 6 | 1 | Versão do formato: 1 |
| 7 | 1 | Custo do scrypt, em log2 de N: 16 |
| 8 | 1 | r do scrypt: 8 |
| 9 | 1 | p do scrypt: 2 |
| 10 | 16 | Sal, novo a cada cópia |
| 26 | 12 | Vetor inicial do AES-GCM, novo a cada cópia |
| 38 | 4 | Tamanho do conteúdo cifrado, com o byte maior primeiro |
| 42 | … | Conteúdo cifrado |
| fim | 16 | Selo do AES-GCM |

- Os 42 bytes do cabeçalho entram no selo, como dado autenticado. Mudar qualquer um deles impede a abertura.
- O conteúdo é um JSON com a data, a versão do banco e as linhas de todas as tabelas. Uma tabela nova entra sozinha.
- A senha passa por NFKC e vira UTF-8. Sem isso, um “ã” digitado no iPhone poderia não ser o mesmo do Android.
- O nome do arquivo traz só o dia. Sem a senha, dá para ver que é uma cópia do FocusFoxFun, o dia e o tamanho aproximado do que há nela. O apelido e o que foi escrito, não.

**O que entra**

| Entra | Não entra |
|---|---|
| Tudo o que está no banco: perfil, registros, perguntas, sessões, inclusive a que ficou aberta, microaulas lidas, a ideia de hoje, região, idioma do documento e som | O idioma do app, o tema, o movimento e o texto maior |

O que fica de fora é a escolha de como este aparelho mostra o app, e não um dado da família. Essas preferências estão em um arquivo à parte, sem cifra, porque valem antes de o banco abrir. Trazê-las traria dois problemas: a troca deixaria de caber em uma transação, e o app poderia mudar de idioma logo depois de a pessoa escolher outro para ler a tela. Quem troca de aparelho escolhe de novo nas boas-vindas ou em Ajustes. A tela diz isso antes de trocar.

**Restaurar**

1. Sem a senha, o app confere a marca, a versão e o tamanho. Um arquivo cortado é recusado aqui.
2. Com a senha, confere o selo.
3. Monta os dados em um banco na memória, na versão em que eles foram guardados, e aplica as migrações que faltam ([ADR 0006](0006-migracoes-em-sql.md)). Depois confere as ligações e as regras do domínio.
4. Mostra de quem é e quanto há, ao lado do que está no aparelho. A família confirma, e tudo é trocado em uma transação.

O que está guardado só muda no passo 4. Se a troca falhar no meio, fica como estava. Se o diário deste aparelho não abre, a cópia entra em um banco novo, depois de apagar o antigo ([ADR 0010](0010-apagar-tudo-com-marca.md)). Nesse caminho, as preferências também saem.

Em um aparelho ainda sem perfil não há segunda pergunta, porque não há o que perder.

**O custo da derivação**

Medido em 31/12/2026 em um servidor (Xeon Platinum 8581C, 2,1 GHz), com o OpenSSL do Node 24. É a mediana de cinco vezes.

| Derivação | Tempo |
|---|---|
| **scrypt, N = 2^16, r = 8, p = 2 (64 MiB)**, a escolhida | 357 ms |
| scrypt, N = 2^15, r = 8, p = 3 (32 MiB) | 226 ms |
| scrypt, N = 2^17, r = 8, p = 1 (128 MiB) | 339 ms |
| PBKDF2-SHA-256, 600 mil voltas | 97 ms |

As três combinações de scrypt estão entre as que a [OWASP recomenda](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt). A de 64 MiB é cara para quem testa senhas e não pede 128 MiB a um celular simples. **Falta medir em aparelho.** Se ficar lento demais, o custo pode baixar sem mudar o formato, porque vai no cabeçalho.

O leitor aceita N de 2^14 a 2^18, r = 8 e p de 1 a 4. O limite existe porque o custo é gasto antes de o selo ser conferido, e um arquivo alterado poderia pedir memória demais.

**Opções consideradas**

- PBKDF2: quase não usa memória, e placas de vídeo testam muitas senhas ao mesmo tempo.
- Argon2id: seria a primeira escolha da OWASP, mas o `crypto` do Node 22, que o projeto aceita, não o tem, e os testes deixariam de rodar nele.
- `expo-crypto`, que já está no app: cifra com AES-GCM, mas não deriva chave de senha.
- Uma biblioteca só em JavaScript: não traria código nativo. O Pitoku estimou uns 15 s ou mais por abertura no Hermes, com este custo.
- Copiar o arquivo do banco e trocar a chave dele: prenderia a cópia ao formato do SQLCipher e não deixaria conferir o conteúdo com as regras.

**Consequências**

- Uma senha errada e um arquivo alterado dão o mesmo erro, porque o AES-GCM não diz qual foi. A mensagem fala dos dois.
- Sem a senha não há como abrir a cópia, nem por nós. A tela diz isso antes de criar.
- Restaurar substitui tudo. Juntar os dados de dois adultos fica fora da v1.
- Mudar o formato pede uma versão nova no byte 6, e o app continua lendo as antigas. `formato.test.ts` guarda uma cópia do formato 1 que precisa abrir sempre.
- Um app antigo recusa uma cópia feita por um mais novo e pede para atualizar.
- As regras de hoje valem para uma cópia antiga. Tirar um código do diário ou diminuir um limite de texto faria o app recusar cópias que as famílias já guardaram.
- Depois de compartilhar, o arquivo cifrado continua na pasta temporária do app até a próxima cópia ou até o sistema limpar. No iPhone, o arquivo escolhido para restaurar também passa por uma pasta temporária. Apagar tudo limpa as duas ([ADR 0010](0010-apagar-tudo-com-marca.md)).
- Entrou código nativo no app, e o iPhone baixa o OpenSSL pronto durante o `pod install`, com a soma conferida. O build de desenvolvimento precisa ser compilado de novo.
- A declaração de exportação das lojas precisa considerar também esta cifra ([ADR 0001](0001-banco-cifrado-fora-do-backup.md)).
- Nenhuma cópia passou ainda de um iPhone para um Android de verdade, nem o contrário.
