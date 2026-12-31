# Dados

O banco cifrado, as migrações e os repositórios. É a única pasta que toca no banco. Pode usar os tipos de `src/domain/` e não importa de `src/features/` nem de `app/`.

O banco só é aberto por `abrirBanco()`, em `banco/banco.ts`, que confere a cifra e a chave antes. O que acontece quando algo falta está no [ADR 0007](../../docs/adr/0007-chave-e-abertura-do-banco.md).
