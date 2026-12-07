-- Leon: estado do bot no D1. Aplicar com `npm run db:schema -w bot`.
-- Datas em milissegundos desde 1970 (Date.now()).

CREATE TABLE IF NOT EXISTS config (
  chat_id     INTEGER PRIMARY KEY,
  nivel       TEXT    NOT NULL DEFAULT 'B1',
  nivel_desde INTEGER NOT NULL DEFAULT 0, -- só as respostas depois disso contam para mudar de nível
  pausado     INTEGER NOT NULL DEFAULT 0,
  pendente    TEXT,               -- JSON da pergunta que o Leon mandou e espera resposta
  pendente_em INTEGER
);

CREATE TABLE IF NOT EXISTS mensagens (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id INTEGER NOT NULL,
  papel   TEXT    NOT NULL CHECK (papel IN ('user', 'assistant')),
  texto   TEXT    NOT NULL,
  ts      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mensagens_chat_ts ON mensagens (chat_id, ts);

-- Vocabulário, expressões e verbos para a revisão espaçada (caixas de Leitner).
CREATE TABLE IF NOT EXISTS itens (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id    INTEGER NOT NULL,
  tipo       TEXT    NOT NULL,     -- vocab | verbo | expressao
  frente     TEXT    NOT NULL,     -- a palavra, expressão ou verbo
  verso      TEXT    NOT NULL,     -- significado em português
  exemplo    TEXT,
  caixa      INTEGER NOT NULL DEFAULT 0,
  proxima_em INTEGER NOT NULL,
  criado_em  INTEGER NOT NULL,
  UNIQUE (chat_id, frente)
);
CREATE INDEX IF NOT EXISTS itens_revisao ON itens (chat_id, proxima_em);

-- Cada resposta a uma pergunta do Leon: alimenta o nível e o /resumo.
CREATE TABLE IF NOT EXISTS tentativas (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id INTEGER NOT NULL,
  item_id INTEGER,
  tipo    TEXT    NOT NULL,
  acertou INTEGER NOT NULL,
  ts      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tentativas_chat_ts ON tentativas (chat_id, ts);
