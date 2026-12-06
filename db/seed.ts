// Datos de prueba (historia H10.3).  Ejecuta:  npm run seed
//
// Genera 10.000 preguntas de ejemplo y datos relacionados usando generate_series,
// una función de PostgreSQL que produce una serie de números.
// El script es reproducible: borra lo anterior y siempre deja los mismos datos.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_USERS = 100;
const TOTAL_QUESTIONS = 10_000;
const TOTAL_ANSWERS = 15_000;

const TAGS: Array<[string, string]> = [
  ['PostgreSQL', 'postgresql'],
  ['TypeScript', 'typescript'],
  ['JavaScript', 'javascript'],
  ['Node.js', 'nodejs'],
  ['SQL', 'sql'],
  ['Estructuras de Datos', 'estructuras-de-datos'],
  ['Algoritmos', 'algoritmos'],
  ['Redes', 'redes'],
  ['Sistemas Operativos', 'sistemas-operativos'],
  ['Cálculo', 'calculo'],
  ['Git', 'git'],
  ['Docker', 'docker'],
];

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    'TRUNCATE votes, question_tags, answers, questions, tags, users RESTART IDENTITY CASCADE',
  );

  await client.query(
    `INSERT INTO users (nombre, correo, carrera, creado_en)
     SELECT
       'Estudiante ' || n,
       'estudiante' || n || '@universidad.edu.ve',
       CASE (n % 4)
         WHEN 0 THEN 'Ingeniería de Sistemas'
         WHEN 1 THEN 'Ingeniería en Computación'
         WHEN 2 THEN 'Ingeniería Electrónica'
         ELSE 'Licenciatura en Computación'
       END,
       now() - ((n * 2) || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_USERS],
  );

  for (const [nombre, slug] of TAGS) {
    await client.query('INSERT INTO tags (nombre, slug) VALUES ($1, $2)', [nombre, slug]);
  }

  await client.query(
    `INSERT INTO questions (user_id, titulo, cuerpo, estado, votos, creado_en, actualizado_en)
     SELECT
       ((n - 1) % $1::int) + 1,
       'Pregunta técnica #' || n || ': ¿Cómo optimizar consultas y estructuras en el proyecto?',
       'Contexto detallado de la duda académica #' || n || '. Se incluye ejemplo de código, entrada esperada y error obtenido al ejecutar las pruebas.',
       CASE
         WHEN n % 5 = 0 THEN 'closed'
         WHEN n % 2 = 0 THEN 'answered'
         ELSE 'open'
       END,
       0,
       now() - (n || ' minutes')::interval,
       now() - ((n / 2) || ' minutes')::interval
     FROM generate_series(1, $2::int) AS n`,
    [TOTAL_USERS, TOTAL_QUESTIONS],
  );

  await client.query(
    `INSERT INTO answers (question_id, user_id, cuerpo, aceptada, votos, creado_en)
     SELECT
       ((n - 1) % $1::int) + 1,
       ((n * 7) % $2::int) + 1,
       'Respuesta propuesta #' || n || ': Revisa la complejidad algoritmica, valida los índices en PostgreSQL y comprueba los casos borde.',
       (n <= $1::int AND n % 2 = 0),
       0,
       now() - ((n % 5000) || ' minutes')::interval
     FROM generate_series(1, $3::int) AS n`,
    [TOTAL_QUESTIONS, TOTAL_USERS, TOTAL_ANSWERS],
  );

  await client.query(
    `INSERT INTO question_tags (question_id, tag_id)
     SELECT
       q.id,
       ((q.id + offset_idx) % $1::int) + 1
     FROM questions q
     CROSS JOIN (VALUES (0), (3)) AS offsets(offset_idx)`,
    [TAGS.length],
  );

  await client.query(
    `INSERT INTO votes (user_id, question_id, answer_id, valor, creado_en)
     SELECT
       ((n - 1) % $1::int) + 1,
       ((n - 1) / $1::int) + 1,
       NULL,
       CASE WHEN n % 4 = 0 THEN -1 ELSE 1 END,
       now() - ((n % 3000) || ' minutes')::interval
     FROM generate_series(1, 10000) AS n`,
    [TOTAL_USERS],
  );

  await client.query(
    `INSERT INTO votes (user_id, question_id, answer_id, valor, creado_en)
     SELECT
       ((n - 1) % $1::int) + 1,
       NULL,
       ((n - 1) / $1::int) + 1,
       CASE WHEN n % 5 = 0 THEN -1 ELSE 1 END,
       now() - ((n % 3000) || ' minutes')::interval
     FROM generate_series(1, 10000) AS n`,
    [TOTAL_USERS],
  );

  await client.query(
    `UPDATE questions q
     SET votos = COALESCE(v.total, 0)
     FROM (
       SELECT question_id, SUM(valor)::int AS total
       FROM votes
       WHERE question_id IS NOT NULL
       GROUP BY question_id
     ) v
     WHERE q.id = v.question_id`,
  );

  await client.query(
    `UPDATE answers a
     SET votos = COALESCE(v.total, 0)
     FROM (
       SELECT answer_id, SUM(valor)::int AS total
       FROM votes
       WHERE answer_id IS NOT NULL
       GROUP BY answer_id
     ) v
     WHERE a.id = v.answer_id`,
  );

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_USERS} usuarios, ${TAGS.length} etiquetas, ${TOTAL_QUESTIONS.toLocaleString('es-VE')} preguntas y ${TOTAL_ANSWERS.toLocaleString('es-VE')} respuestas insertadas.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}