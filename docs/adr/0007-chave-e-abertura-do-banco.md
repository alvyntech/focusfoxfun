# O app não troca nem apaga a chave por conta própria, e recusa gravar sem cifra

O [ADR 0001](0001-banco-cifrado-fora-do-backup.md) decidiu cifrar o banco e deixá-lo fora do backup. Faltava dizer o que fazer quando o arquivo e a chave se separam: o iPhone pode guardar a chave depois que o app é apagado, e uma restauração pode trazer o arquivo sem ela. Decidimos que o app nunca troca nem apaga uma chave ou um banco por conta própria, e que só grava depois de provar que o arquivo está cifrado. Quando não consegue abrir o diário, ele explica e não muda nada. É a solução do Pitoku ([ADR 0005](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0005-chave-e-backup-do-banco.md)).

**A chave**

- São 32 bytes aleatórios, criados no primeiro uso com `expo-crypto` e guardados com `expo-secure-store`. Vão para o SQLCipher como bytes, sem derivação de senha.
- No iPhone, ela usa `WHEN_UNLOCKED_THIS_DEVICE_ONLY`: não migra para outro aparelho e só é lida com a tela desbloqueada.
- Não pedimos biometria. Mudar uma digital ou o rosto cadastrado invalidaria a chave, e o diário estaria perdido.
- O app relê a chave antes de criar o banco. No Android, a biblioteca não avisa quando a gravação falha.

**A cifra**

- O `expo-sqlite` é compilado do código, com `useSQLCipher`. O binário pronto do pacote usa o SQLite comum, em que `PRAGMA key` não faz nada e não dá erro.
- Por isso o app confere `PRAGMA cipher_version` antes de tudo e, depois de criar o banco, lê os primeiros bytes do arquivo. Sem uma das duas provas, não grava.

**O backup**

- **Android:** `allowBackup` fica desligado, e regras de extração excluem tudo da nuvem e da passagem direta. No Android 12 ou mais novo, só o `allowBackup` [não impede a passagem direta](https://developer.android.com/about/versions/12/behavior-changes-12#backup-restore) em algumas marcas.
- **iPhone:** a pasta do banco é marcada como fora do backup a cada abertura do app, no código que `plugins/banco-fora-do-backup.js` gera.

**O que acontece em cada caso**

| O que o app encontra | Quando acontece | Resultado |
|---|---|---|
| Nem chave nem banco | Primeiro uso, ou app reinstalado no Android | Cria os dois |
| Chave sem banco | App reinstalado no iPhone | Diário vazio, com a mesma chave |
| Banco sem chave | O arquivo chegou de outro aparelho, apesar das regras | Explica e não cria outra chave |
| Banco e chave que não combinam, ou arquivo danificado | O mesmo, ou defeito no disco | Explica e não muda nada |
| O cofre deu erro | Não dá para saber se há chave | Explica, não cria nada e tenta de novo a pedido |
| Banco legível, sem cifra | Um build antigo gravou sem SQLCipher | Recusa |
| O banco abre, mas uma migração falha | Falta de espaço, ou um defeito do app | Explica e não altera nada ([ADR 0006](0006-migracoes-em-sql.md)) |
| Um banco de uma versão mais nova | O app foi trocado por um mais antigo | Explica e não altera nada |
| Sem SQLCipher | Build errado | Recusa antes de criar a chave e o arquivo |

**As saídas quando o diário não abre**

Nos casos em que esperar ou atualizar o app não resolve (banco sem chave, banco ilegível e banco sem cifra), a tela também oferece trazer uma cópia ou começar de novo. As duas apagam o diário que não abre, e só depois de duas confirmações da família. Antes de apagar, o app tenta abrir mais uma vez, porque a falha pode ter sido passageira. A ordem está no [ADR 0010](0010-apagar-tudo-com-marca.md).

**A imagem na lista de recentes**

O plugin `plugins/cobrir-nos-recentes.js` põe a cobertura no código nativo, para valer antes de o JavaScript carregar.

| Sistema | Como | A família pode capturar a tela? |
|---|---|---|
| iPhone | Uma janela lisa cobre o app quando a cena vai perder o foco | Sim |
| Android 13 ou mais novo | [`setRecentsScreenshotEnabled(false)`](https://developer.android.com/reference/android/app/Activity#setRecentsScreenshotEnabled(boolean)) | Sim |
| Android 12 ou mais antigo | `FLAG_SECURE`, porque não há outra forma garantida | Não |

**Opções consideradas**

- Criar uma chave nova quando ela falta: o app voltaria a abrir, mas apagaria o diário sem a família pedir.
- Levar a chave pelas Chaves do iCloud: poria a chave na nuvem e não serviria para o Android.
- `expo-screen-capture`: no Android, cobre os recentes só com o `FLAG_SECURE`, que barra a captura em todas as versões, e o pacote declara permissões de leitura de imagens. No iPhone, desfoca em vez de cobrir e depende do JavaScript já ter carregado.
- Ligar o `FLAG_SECURE` só ao sair do app: o momento em que o Android tira a imagem varia, e ela poderia sair descoberta.

**Consequências**

- Quem reinstala o app ou troca de aparelho sem a cópia cifrada ([ADR 0009](0009-formato-da-copia-cifrada.md)) perde o diário. O texto de privacidade em `src/locales/` diz isso.
- Mudar o nome da chave, o nome do arquivo ou a pasta do banco deixa sem abrir os diários que já existem.
- No iPhone, a cobertura também aparece em interrupções curtas, como a Central de Controle.
- `tests/projeto-nativo.test.ts` gera os projetos nativos e confere cada item. O efeito em um aparelho precisa ser visto em um aparelho.
