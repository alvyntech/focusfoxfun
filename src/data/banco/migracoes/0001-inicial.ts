// Dias são texto em AAAA-MM-DD, no fuso do aparelho em que aconteceram, e nunca são recalculados.
// Instantes são ISO 8601 em UTC e só servem para ordenar. Nulo é o que não foi informado.
// A coluna `unica` deixa a tabela com uma linha só.
export const inicial = `
CREATE TABLE perfil (
  unica INTEGER PRIMARY KEY NOT NULL CHECK (unica = 1),
  apelido TEXT,
  faixa TEXT NOT NULL CHECK (faixa IN ('abaixo_de_2', '2_a_3', '4_a_5'))
) STRICT;

CREATE TABLE ajustes (
  unica INTEGER PRIMARY KEY NOT NULL CHECK (unica = 1),
  regiao TEXT NOT NULL,
  idioma_do_documento TEXT,
  som INTEGER NOT NULL CHECK (som IN (0, 1))
) STRICT;

CREATE TABLE registro (
  id TEXT PRIMARY KEY NOT NULL,
  tema TEXT NOT NULL CHECK (
    tema IN ('sono', 'alimentacao', 'banheiro', 'momento_dificil', 'momento_bom')
  ),
  dia TEXT NOT NULL,
  hora TEXT NOT NULL,
  detalhes TEXT NOT NULL CHECK (json_valid(detalhes)),
  observacao TEXT,
  escrito_no_dia TEXT NOT NULL,
  criado_em TEXT NOT NULL
) STRICT;
CREATE INDEX registro_por_dia ON registro (dia, hora);

CREATE TABLE pergunta (
  id TEXT PRIMARY KEY NOT NULL,
  texto TEXT NOT NULL,
  ordem INTEGER NOT NULL UNIQUE
) STRICT;

CREATE TABLE sessao (
  id TEXT PRIMARY KEY NOT NULL,
  dia TEXT NOT NULL,
  comecou_em TEXT NOT NULL
) STRICT;
CREATE INDEX sessao_por_dia ON sessao (dia);

CREATE TABLE brincadeira_feita (
  sessao_id TEXT NOT NULL REFERENCES sessao (id) ON DELETE CASCADE,
  posicao INTEGER NOT NULL CHECK (posicao BETWEEN 0 AND 2),
  brincadeira TEXT NOT NULL,
  PRIMARY KEY (sessao_id, posicao)
) STRICT;

CREATE TABLE sessao_em_andamento (
  unica INTEGER PRIMARY KEY NOT NULL CHECK (unica = 1),
  dia TEXT NOT NULL,
  comecou_em TEXT NOT NULL
) STRICT;

CREATE TABLE etapa_em_andamento (
  sessao INTEGER NOT NULL REFERENCES sessao_em_andamento (unica) ON DELETE CASCADE,
  posicao INTEGER NOT NULL CHECK (posicao BETWEEN 0 AND 2),
  brincadeira TEXT NOT NULL,
  situacao TEXT NOT NULL CHECK (situacao IN ('a_fazer', 'feita', 'pulada')),
  PRIMARY KEY (sessao, posicao)
) STRICT;

CREATE TABLE microaula_lida (
  microaula TEXT NOT NULL,
  dia TEXT NOT NULL,
  PRIMARY KEY (microaula, dia)
) STRICT;

CREATE TABLE ideia_de_hoje (
  unica INTEGER PRIMARY KEY NOT NULL CHECK (unica = 1),
  microaula TEXT NOT NULL,
  dia TEXT NOT NULL
) STRICT;
`
