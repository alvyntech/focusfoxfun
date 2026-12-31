# O banco é cifrado e fica fora do backup do sistema

O diário reúne sono, alimentação, banheiro e momentos difíceis de uma criança pequena, e o backup do iOS ou do Android poderia levá-lo para a nuvem sem a família perceber. Decidimos cifrar o banco com SQLCipher, guardar a chave só no cofre do aparelho e deixar os dois fora do backup do sistema. É a mesma solução do Pitoku ([ADR 0002](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0002-banco-cifrado-com-sqlcipher.md) e [ADR 0005](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0005-chave-e-backup-do-banco.md)), porque o dado é igualmente sensível.

**Consequências**

- Quem troca de aparelho ou reinstala o app não recebe o diário de volta pelo sistema. A passagem é por uma cópia cifrada com senha, que o app cria e restaura, e o app precisa dizer isso com clareza.
- Sem a senha, ninguém abre a cópia, nem nós.
- O app não roda no Expo Go: o desenvolvimento usa um build próprio.
- A declaração de exportação das lojas precisa considerar a cifra.
