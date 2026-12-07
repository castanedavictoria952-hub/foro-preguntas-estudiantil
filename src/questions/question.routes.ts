import { Router } from 'express';
import { z } from 'zod';
import type { Pool } from '../shared/db.ts';
import { createQuestionInputSchema, questionStatusSchema } from './question.model.ts';
import { createQuestionRepository } from './question.repository.ts';

const questionIdSchema = z.coerce.number().int().positive();

const createQuestionBodySchema = createQuestionInputSchema.extend({
  titulo: z.string().trim().min(10, 'El título debe tener al menos 10 caracteres').max(200),
});

const updateQuestionInputSchema = z
  .object({
    titulo: z.string().trim().min(10, 'El título debe tener al menos 10 caracteres').max(200).optional(),
    cuerpo: z.string().trim().min(10, 'La descripción debe tener al menos 10 caracteres').optional(),
    estado: questionStatusSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar',
  });

export function createQuestionRouter(pool: Pool): Router {
  const router = Router();
  const repo = createQuestionRepository(pool);

  router.get('/', async (_req, res, next) => {
    try {
      const questions = await repo.list();
      res.status(200).json({ data: questions });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const parsedId = questionIdSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        res.status(400).json({ error: 'ID de pregunta no válido' });
        return;
      }

      const question = await repo.findById(parsedId.data);
      if (!question) {
        res.status(404).json({ error: 'Pregunta no encontrada' });
        return;
      }

      res.status(200).json({ data: question });
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = createQuestionBodySchema.parse(req.body);
      const created = await repo.create(input);
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:id', async (req, res, next) => {
    try {
      const parsedId = questionIdSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        res.status(400).json({ error: 'ID de pregunta no válido' });
        return;
      }

      const patchData = updateQuestionInputSchema.parse(req.body);
      const updated = await repo.update(parsedId.data, patchData);
      if (!updated) {
        res.status(404).json({ error: 'Pregunta no encontrada' });
        return;
      }

      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const parsedId = questionIdSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        res.status(400).json({ error: 'ID de pregunta no válido' });
        return;
      }

      const deleted = await repo.delete(parsedId.data);
      if (!deleted) {
        res.status(404).json({ error: 'Pregunta no encontrada' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}