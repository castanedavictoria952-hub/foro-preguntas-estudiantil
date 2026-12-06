import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool, type Pool } from '../../src/shared/db.ts';

describe('API base y salud', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;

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

  afterAll(async () => {
    if (pool) {
      await pool.end();
    }
  });

  it('responde ok en /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('responde 404 en rutas /api inexistentes', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
  });
});