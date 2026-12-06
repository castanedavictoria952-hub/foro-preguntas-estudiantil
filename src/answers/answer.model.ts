export interface Answer {
  id: number;
  questionId: number;
  userId: number;
  cuerpo: string;
  aceptada: boolean;
  votos: number;
  creadoEn: string;
}