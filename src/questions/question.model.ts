export type QuestionStatus = 'open' | 'answered' | 'closed';

export interface Question {
  id: number;
  userId: number;
  titulo: string;
  cuerpo: string;
  estado: QuestionStatus;
  votos: number;
  creadoEn: string;
  actualizadoEn: string;
}