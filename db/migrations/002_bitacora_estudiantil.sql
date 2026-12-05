-- Migración 002 · Esquema de Bitácora Estudiantil (6 tablas del modelo ER de H10.1).

CREATE TABLE users (
  id         integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text        NOT NULL,
  correo     text        NOT NULL UNIQUE,
  carrera    text        NOT NULL,
  creado_en  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tags (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre  text    NOT NULL UNIQUE,
  slug    text    NOT NULL UNIQUE
);

CREATE TABLE questions (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  titulo         text        NOT NULL CHECK (char_length(titulo) >= 10),
  cuerpo         text        NOT NULL,
  estado         text        NOT NULL DEFAULT 'open' CHECK (estado IN ('open', 'answered', 'closed')),
  votos          integer     NOT NULL DEFAULT 0,
  creado_en      timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE answers (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id  integer     NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  user_id      integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  cuerpo       text        NOT NULL,
  aceptada     boolean     NOT NULL DEFAULT false,
  votos        integer     NOT NULL DEFAULT 0,
  creado_en    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE votes (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  question_id  integer     REFERENCES questions (id) ON DELETE CASCADE,
  answer_id    integer     REFERENCES answers (id) ON DELETE CASCADE,
  valor        integer     NOT NULL CHECK (valor IN (-1, 1)),
  creado_en    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT votes_target_check CHECK (
    (question_id IS NOT NULL)::int + (answer_id IS NOT NULL)::int = 1
  )
);

CREATE UNIQUE INDEX votes_user_question_unique
  ON votes (user_id, question_id)
  WHERE question_id IS NOT NULL;

CREATE UNIQUE INDEX votes_user_answer_unique
  ON votes (user_id, answer_id)
  WHERE answer_id IS NOT NULL;

CREATE TABLE question_tags (
  question_id  integer NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  tag_id       integer NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, tag_id)
);