// Arma la aplicación Express: conecta las rutas de cada funcionalidad del producto.
// Recibe sus dependencias (el pool de la base de datos) en lugar de crearlas: así las
// pruebas de integración pueden pasar la base de pruebas.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { createQuestionRouter } from '../questions/question.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import type { OperationLog } from '../shared/operation-log.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }
  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({
  pool,
  operationLog,
}: {
  pool: Pool;
  operationLog?: OperationLog;
}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  if (operationLog) {
    app.use((req, res, next) => {
      const writeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
      if (!writeMethods.has(req.method)) {
        next();
        return;
      }

      res.on('finish', () => {
        if (res.statusCode >= 200 && res.statusCode < 400) {
          const cleanPath = req.originalUrl.split('?')[0];
          const segments = cleanPath.replace(/^\/api\/?/, '').split('/').filter(Boolean);
          const entity = segments[0] ?? 'unknown';
          const maybeId = segments[1] !== undefined ? Number(segments[1]) : undefined;
          const id = maybeId !== undefined && Number.isInteger(maybeId) ? maybeId : undefined;

          const actionByMethod: Record<string, string> = {
            POST: 'create',
            PUT: 'update',
            PATCH: 'update',
            DELETE: 'delete',
          };

          void operationLog
            .write({
              action: actionByMethod[req.method] ?? req.method.toLowerCase(),
              entity,
              ...(id !== undefined ? { id } : {}),
            })
            .catch((err) => {
              logger.error('Error escribiendo en operation-log', err);
            });
        }
      });

      next();
    });
  }

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Una línea por funcionalidad. En H5.1 aquí se registra /api/questions.
  app.use('/api/questions', createQuestionRouter(pool));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // En producción el mismo servidor entrega el frontend ya construido (npm run build).
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}