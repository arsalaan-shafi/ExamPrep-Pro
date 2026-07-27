import { z } from 'zod';

export const sjtResponseSchema = z.object({
  attemptId: z.string().uuid(),
  questionId: z.string().uuid(),
  bestOptionId: z.string().uuid(),
  worstOptionId: z.string().uuid(),
});
