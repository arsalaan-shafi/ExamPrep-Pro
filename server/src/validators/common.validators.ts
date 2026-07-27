import { z } from 'zod';

export const uuidParamSchema = z.object({
  id: z.string().uuid({ message: 'Invalid UUID format' }),
});

export const sectionParamSchema = z.object({
  sectionId: z.string().uuid({ message: 'Invalid section UUID format' }),
});

export const attemptParamSchema = z.object({
  attemptId: z.string().uuid({ message: 'Invalid attempt UUID format' }),
});

export const paginationQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
});
