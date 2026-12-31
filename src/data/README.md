# Dados

O banco cifrado, as migrações, os repositórios e as preferências do aparelho. É a única pasta que toca no banco, e o lint barra as outras. Pode usar os tipos de `src/domain/` e não importa de `src/features/` nem de `app/`.

O banco só é aberto por `abrirBanco()`, em `banco/banco.ts`, que confere a cifra e a chave antes e depois aplica as migrações. Antes, ele termina um apagamento que ficou pela metade. O que acontece quando algo falta está no [ADR 0007](../../docs/adr/0007-chave-e-abertura-do-banco.md).

## Ler e guardar

As telas usam `useRepositorios()`, de `src/features/banco/useRepositorios.ts`:

```ts
const { registros } = useRepositorios()
await registros.criar({ tema: 'sono', dia, hora, detalhes: { como: 'acordou' }, observacao: null })
```

| Repositório | O que oferece |
|---|---|
| `perfil` | `ler` (nulo antes das boas-vindas) e `guardar` |
| `ajustes` | `ler` e `mudar`: região, idioma do documento e som |
| `registros` | `listar` com filtro de tema e período, `porId`, `criar`, `editar` e `apagar` |
| `perguntas` | `listar`, `criar`, `editar` e `apagar` |
| `sessoes` | `comecar`, `marcar`, `encerrar`, `emAndamento`, `houveHoje` e `listar` |
| `microaulas` | `marcarLida`, `tentarHoje`, `ideiaDeHoje`, `tirarIdeia` e `leituras` |
| `uso` | `dias`, para a mensagem semanal do piloto |
| `exportacao` | `ler`, com tudo de uma vez, para o arquivo da família |

- Os dados passam pelas regras de `src/domain/` antes de entrar. O que não pode ser guardado dá `DadosInvalidos`, com o nome do campo e sem o que a família escreveu.
- Toda escrita passa por `emTransacao()`, em `banco/conexao.ts`. Uma escrita fora dela pode ser desfeita junto com outra.
- Quem sabe que dia é hoje é o repositório. A tela só informa o dia e a hora de um registro: use `dataDe` e `horaDe`, de `src/domain/data.ts`.
- Os repositórios aceitam um registro no futuro. Impedir a escolha é da tela.

## As preferências

Em `preferencias/`. O idioma do app, o tema, o movimento e o texto maior ficam em um arquivo sem cifra, na pasta do banco, porque valem antes de o diário abrir. Não guarde ali nada do perfil nem do diário.

## Apagar tudo

Em `apagar/`. `pedirApagamento()`, em `banco/banco.ts`, deixa uma marca ao lado do banco. A próxima `abrirBanco()` apaga tudo, tira a marca e cria um banco vazio, mesmo que o app feche no meio. A ordem e os motivos estão no [ADR 0010](../../docs/adr/0010-apagar-tudo-com-marca.md).

- O que fica na pasta do banco ou na pasta temporária do app já é apagado. Um dado guardado em outro lugar, como o lembrete do piloto, pede um passo novo em `partesDoApagamento`.
- Um arquivo para compartilhar vai em `Paths.cache`, com a extensão `.focusfoxfun` ou `.pdf`, ou com um nome `focusfoxfun….json`. É assim que o app sabe avisar se um deles não saiu.

## O lembrete do piloto

Em `lembrete/`. Os avisos ficam na lista do sistema, e não no banco. Só `expo-notifications.piloto.ts` importa a biblioteca, e só as partes de avisos locais. Fora do pacote do piloto vale `cancelar.ts`, que não faz nada ([ADR 0002](../../docs/adr/0002-notificacao-local-sem-fcm.md)).

## A cópia cifrada

Em `copia/`. `criarCopia()` lê todas as tabelas e devolve o arquivo `.focusfoxfun`. `abrirCopia()` confere a cópia em um banco na memória, e só `trocarDados()` muda o que está guardado. O formato e os motivos estão no [ADR 0009](../../docs/adr/0009-formato-da-copia-cifrada.md).

- Uma tabela nova entra na cópia sozinha. Uma regra que o SQLite não confere, como uma data válida, entra em `conferirRegras()`, em `dados.ts`.
- Uma cópia antiga passa pelas migrações e depois pelas regras de hoje. Tirar um código ou diminuir um limite em `src/domain/` faria o app recusar cópias que as famílias já guardaram.
- Não mude nem gere de novo a cópia fixa de `formato.test.ts`.

## Mudar as tabelas

1. Crie `banco/migracoes/NNNN-<o-que-muda>.ts` com o SQL e acrescente no fim da lista em `index.ts`. Não mude uma migração que já saiu em uma versão do app.
2. Atualize [o diagrama do banco](../../docs/diagrams/database.md). Um teste compara as colunas.
3. Leve a coluna nova à exportação: `repositorios/exportacao.ts` e `src/features/exportar/montarArquivo.ts`. `tests/exportacao-completa.test.ts` falha enquanto ela não aparecer no arquivo.

`npm test` leva um diário fictício da versão 1 até a atual e confere se tudo continua lá. O motivo de não haver um ORM está no [ADR 0006](../../docs/adr/0006-migracoes-em-sql.md).
