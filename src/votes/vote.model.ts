export type VoteValue = -1 | 1;

export interface Vote {
  id: number;
  userId: number;
  questionId: number | null;
  answerId: number | null;
  valor: VoteValue;
  creadoEn: string;
}