import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool, type Pool } from '../../src/shared/db.ts';

describe('API de preguntas (/api/questions)', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;
  let userId: number;

  beforeAll(async () => {
    try {
      process.loadEnvFile('.env');
    } catch {
      // En CI las variables de entorno ya vienen cargadas.
    }

    const url = process.env.TEST_DATABASE_URL;
    if (!url) {
      throw new Error('Falta TEST_DATABASE_URL para las pruebas de integración.');
    }

    pool = createPool(url);
    app = createApp({ pool });
    await pool.query('SELECT 1');
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE questions, users RESTART IDENTITY CASCADE');
    const userResult = await pool.query<{ id: number }>(
      `INSERT INTO users (nombre, correo, carrera)
       VALUES ($1, $2, $3)
       RETURNING id`,
      ['Estudiante Prueba', 'prueba.h51@example.com', 'Ingeniería de Sistemas']
    );
    userId = userResult.rows[0].id;
  });

  afterAll(async () => {
    if (pool) {
      await pool.end();
    }
  });

  it('crea, lista, consulta, edita y elimina una pregunta', async () => {
    const createRes = await request(app).post('/api/questions').send({
      userId,
      titulo: '¿Cómo funciona SQL parametrizado?',
      cuerpo: 'Quiero entender cómo evitar inyección SQL usando parámetros en PostgreSQL.',
    });

    expect(createRes.status).toBe(201);
    const created = createRes.body.data;
    expect(created.id).toBeTypeOf('number');
    expect(created.titulo).toBe('¿Cómo funciona SQL parametrizado?');
    expect(created.estado).toBe('open');

    const listRes = await request(app).get('/api/questions');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);

    const getRes = await request(app).get(`/api/questions/${created.id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.id).toBe(created.id);

    const patchRes = await request(app).patch(`/api/questions/${created.id}`).send({
      estado: 'answered',
      titulo: '¿Cómo funciona SQL parametrizado en pg?',
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.estado).toBe('answered');
    expect(patchRes.body.data.titulo).toBe('¿Cómo funciona SQL parametrizado en pg?');

    const deleteRes = await request(app).delete(`/api/questions/${created.id}`);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/questions/${created.id}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('devuelve 400 cuando los datos para crear son inválidos', async () => {
    const res = await request(app).post('/api/questions').send({
      userId,
      titulo: 'corto',
      cuerpo: 'muy corto',
    });

    expect(res.status).toBe(400);
  });

  it('devuelve 404 cuando la pregunta no existe', async () => {
    const res = await request(app).get('/api/questions/999999');
    expect(res.status).toBe(404);
  });
});