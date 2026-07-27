import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().transform((val) => parseInt(val, 10)).default('3001'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters long'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters long'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_VIDEO_SIZE_MB: z.string().transform((val) => parseInt(val, 10)).default('100'),
  MAX_AUDIO_SIZE_MB: z.string().transform((val) => parseInt(val, 10)).default('50'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:5174'),
  RATE_LIMIT_WINDOW_MS: z.string().transform((val) => parseInt(val, 10)).default('900000'),
  RATE_LIMIT_MAX: z.string().transform((val) => parseInt(val, 10)).default('100'),
}).refine(
  (data) => {
    if (data.NODE_ENV === 'production') {
      return data.JWT_SECRET !== 'change-this-to-a-long-random-string' && data.JWT_REFRESH_SECRET !== 'change-this-to-a-long-random-string';
    }
    return true;
  },
  { message: 'In production mode, JWT secrets must be explicitly configured and non-default.' }
);

export const env = envSchema.parse(process.env);
