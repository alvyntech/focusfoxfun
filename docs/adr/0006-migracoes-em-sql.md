# Migrações e consultas em SQL, sem ORM

O banco tem dez tabelas pequenas e consultas curtas. Decidimos escrever o SQL direto sobre o `expo-sqlite`, como no Pitoku ([ADR 0007](https://github.com/alvyntech/pitoku/blob/main/docs/adr/0007-migracoes-em-sql.md)). As migrações são uma lista em ordem, e a versão do banco fica em `PRAGMA user_version`. O mesmo código roda nos testes contra um SQLite de verdade, o do Node, sem simulador.

**Opção considerada**

- Drizzle ORM: traria consultas com tipo e migrações geradas. Em troca, pede duas dependências, uma mudança no empacotador e uma tabela própria de controle. Não resolveria sozinho a fila de escritas nem o cuidado com as chaves estrangeiras.

**Como funciona**

- Cada migração roda em uma transação, com a troca da versão junto. Se falhar, o banco fica como estava, e o app explica.
- As chaves estrangeiras ficam desligadas durante as migrações, porque refazer uma tabela com elas ligadas apagaria em cascata o que aponta para ela. Antes de confirmar, `PRAGMA foreign_key_check` procura ligações quebradas. Depois elas são ligadas.
- Um banco feito por um app mais novo não é aberto nem alterado. A tela pede a versão mais recente.
- Toda escrita passa por uma fila, em `emTransacao()`. Na mesma conexão, uma escrita solta entraria na transação de outra. O `withExclusiveTransactionAsync` do `expo-sqlite` abre outra conexão, sem a chave do SQLCipher, e por isso não serve.

**Consequências**

- Os tipos das linhas são escritos à mão. Os testes dos repositórios conferem se o que foi guardado volta igual.
- Uma migração publicada não muda mais. Para corrigir, acrescente outra. As famílias do piloto mantêm o diário na v1, então isso vale desde o primeiro build do piloto.
- Os detalhes do registro ficam em JSON. Mudar o nome ou o sentido de uma opção pede uma migração que mude também esse JSON.
