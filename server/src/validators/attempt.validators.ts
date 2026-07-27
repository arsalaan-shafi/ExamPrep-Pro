import { z } from 'zod';

export const createAttemptSchema = z.object({
  examId: z.string().uuid(),
});
