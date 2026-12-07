import type { Pool } from '../shared/db.ts';
import type { CreateQuestionInput, Question, QuestionStatus } from './question.model.ts';

interface QuestionRow {
  id: number;
  user_id: number;
  titulo: string;
  cuerpo: string;
  estado: QuestionStatus;
  votos: number;
  creado_en: Date | string;
  actualizado_en: Date | string;
}

export interface UpdateQuestionInput {
  titulo?: string;
  cuerpo?: string;
  estado?: QuestionStatus;
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapRowToQuestion(row: QuestionRow): Question {
  return {
    id: row.id,
    userId: row.user_id,
    titulo: row.titulo,
    cuerpo: row.cuerpo,
    estado: row.estado,
    votos: row.votos,
    creadoEn: toIsoString(row.creado_en),
    actualizadoEn: toIsoString(row.actualizado_en),
  };
}

export function createQuestionRepository(pool: Pool) {
  return {
    async list(): Promise<Question[]> {
      const result = await pool.query<QuestionRow>(
        `SELECT id, user_id, titulo, cuerpo, estado, votos, creado_en, actualizado_en
         FROM questions
         ORDER BY creado_en DESC, id DESC`
      );
      return result.rows.map(mapRowToQuestion);
    },

    async findById(id: number): Promise<Question | null> {
      const result = await pool.query<QuestionRow>(
        `SELECT id, user_id, titulo, cuerpo, estado, votos, creado_en, actualizado_en
         FROM questions
         WHERE id = $1`,
        [id]
      );
      const row = result.rows[0];
      return row ? mapRowToQuestion(row) : null;
    },

    async create(input: CreateQuestionInput): Promise<Question> {
      const result = await pool.query<QuestionRow>(
        `INSERT INTO questions (user_id, titulo, cuerpo)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, titulo, cuerpo, estado, votos, creado_en, actualizado_en`,
        [input.userId, input.titulo, input.cuerpo]
      );
      return mapRowToQuestion(result.rows[0]);
    },

    async update(id: number, input: UpdateQuestionInput): Promise<Question | null> {
      const result = await pool.query<QuestionRow>(
        `UPDATE questions
         SET titulo = COALESCE($2, titulo),
             cuerpo = COALESCE($3, cuerpo),
             estado = COALESCE($4, estado),
             actualizado_en = now()
         WHERE id = $1
         RETURNING id, user_id, titulo, cuerpo, estado, votos, creado_en, actualizado_en`,
        [id, input.titulo ?? null, input.cuerpo ?? null, input.estado ?? null]
      );
      const row = result.rows[0];
      return row ? mapRowToQuestion(row) : null;
    },

    async delete(id: number): Promise<boolean> {
      const result = await pool.query<{ id: number }>(
        `DELETE FROM questions
         WHERE id = $1
         RETURNING id`,
        [id]
      );
      return result.rowCount !== null && result.rowCount > 0;
    },
  };
}