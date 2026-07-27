import { z } from 'zod';

export const createQuestionSchema = z.object({
  sectionId: z.string().uuid(),
  order: z.number().int(),
});
