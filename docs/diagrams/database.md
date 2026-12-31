# O que o banco guarda

O aparelho guarda os dados de uma família só, sobre uma criança. As tabelas nascem nas [migrações](../../src/data/banco/migracoes/index.ts), e um teste confere se este diagrama tem as mesmas tabelas e colunas.

```mermaid
erDiagram
    SESSAO ||--|{ BRINCADEIRA_FEITA : teve
    SESSAO_EM_ANDAMENTO ||--|{ ETAPA_EM_ANDAMENTO : tem

    PERFIL {
        int unica PK "sempre 1"
        text apelido "opcional"
        text faixa "abaixo_de_2, 2_a_3 ou 4_a_5"
    }
    AJUSTES {
        int unica PK "sempre 1"
        text regiao "ontario ou outro_lugar"
        text idioma_do_documento "nulo = o do app"
        bool som "desligado no início"
    }
    REGISTRO {
        text id PK
        text tema "cinco temas"
        text dia "o dia de que o registro fala"
        text hora "HH:MM"
        text detalhes "opções tocadas, em JSON"
        text observacao "opcional"
        text escrito_no_dia "para os dias de uso"
        text criado_em
    }
    PERGUNTA {
        text id PK
        text texto
        int ordem
    }
    SESSAO {
        text id PK
        text dia "o dia em que começou"
        text comecou_em
    }
    BRINCADEIRA_FEITA {
        text sessao_id PK, FK
        int posicao PK "0 a 2"
        text brincadeira "id do conteúdo"
    }
    SESSAO_EM_ANDAMENTO {
        int unica PK "sempre 1"
        text dia
        text comecou_em
    }
    ETAPA_EM_ANDAMENTO {
        int sessao PK, FK
        int posicao PK "0 a 2"
        text brincadeira "id do conteúdo"
        text situacao "a_fazer, feita ou pulada"
    }
    MICROAULA_LIDA {
        text microaula PK "id do conteúdo"
        text dia PK
    }
    IDEIA_DE_HOJE {
        int unica PK "sempre 1"
        text microaula "id do conteúdo"
        text dia
    }
```

- Não há nome completo, data de nascimento, foto, diagnóstico, pontuação nem análise. Um teste acusa uma coluna assim e qualquer coluna numérica nova.
- Uma sessão só chega a `SESSAO` ao terminar, e só com ao menos uma brincadeira feita. As puladas não ficam. Enquanto está aberta, ela vive em `SESSAO_EM_ANDAMENTO`, para voltar de onde parou.
- O histórico não guarda quanto tempo a sessão durou nem como ela foi.
- Trocar a faixa etária muda só `PERFIL`. Ao passar para abaixo de 2, a sessão aberta também é encerrada.
- Os detalhes do registro ficam em JSON porque as opções de cada tema ainda podem mudar com as entrevistas. As aceitas hoje estão em [`src/domain/registro.ts`](../../src/domain/registro.ts).
- Tema, faixa, região e detalhes são códigos. O nome que aparece vem dos textos.
- Os dias usam AAAA-MM-DD no fuso em que aconteceram e nunca são recalculados. `criado_em` e `comecou_em` são instantes em UTC, só para ordenar.
- O idioma do app, o tema, o movimento e o texto maior ficam fora do banco, em um arquivo ao lado dele, porque valem antes de ele abrir.
