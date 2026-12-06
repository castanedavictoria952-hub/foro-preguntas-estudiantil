import { z } from 'zod';

// --- Preguntas (Questions) ---
export const questionStatusSchema = z.enum(['open', 'answered', 'closed']);
export type QuestionStatus = z.infer<typeof questionStatusSchema>;

export const questionSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  titulo: z.string().trim().min(1),
  cuerpo: z.string().trim().min(1),
  estado: questionStatusSchema,
  votos: z.number().int(),
  creadoEn: z.string().min(1),
  actualizadoEn: z.string().min(1),
});
export type Question = z.infer<typeof questionSchema>;

export const createQuestionInputSchema = z.object({
  userId: z.number().int().positive(),
  titulo: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(200),
  cuerpo: z.string().trim().min(10, 'La descripción debe tener al menos 10 caracteres'),
  tags: z.array(z.string().trim().min(1)).max(5).optional(),
});
export type CreateQuestionInput = z.infer<typeof createQuestionInputSchema>;

// --- Respuestas (Answers) ---
export const answerSchema = z.object({
  id: z.number().int().positive(),
  questionId: z.number().int().positive(),
  userId: z.number().int().positive(),
  cuerpo: z.string().trim().min(1),
  aceptada: z.boolean(),
  votos: z.number().int(),
  creadoEn: z.string().min(1),
});
export type Answer = z.infer<typeof answerSchema>;

export const createAnswerInputSchema = z.object({
  questionId: z.number().int().positive(),
  userId: z.number().int().positive(),
  cuerpo: z.string().trim().min(5, 'La respuesta debe tener al menos 5 caracteres'),
});
export type CreateAnswerInput = z.infer<typeof createAnswerInputSchema>;

// --- Votos (Votes) ---
export const voteValueSchema = z.union([z.literal(-1), z.literal(1)]);
export type VoteValue = z.infer<typeof voteValueSchema>;

export const voteSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  questionId: z.number().int().positive().nullable(),
  answerId: z.number().int().positive().nullable(),
  valor: voteValueSchema,
  creadoEn: z.string().min(1),
});
export type Vote = z.infer<typeof voteSchema>;

export const createVoteInputSchema = z.object({
  userId: z.number().int().positive(),
  questionId: z.number().int().positive().nullable().optional(),
  answerId: z.number().int().positive().nullable().optional(),
  valor: voteValueSchema,
});
export type CreateVoteInput = z.infer<typeof createVoteInputSchema>;

// --- Etiquetas (Tags) ---
export const tagSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string().trim().min(1),
  slug: z.string().trim().min(1),
});
export type Tag = z.infer<typeof tagSchema>;

export const createTagInputSchema = z.object({
  nombre: z.string().trim().min(1).max(40),
  slug: z.string().trim().min(1).max(40),
});
export type CreateTagInput = z.infer<typeof createTagInputSchema>;