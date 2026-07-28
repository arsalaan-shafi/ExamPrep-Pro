import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
    PORT: z
      .string()
      .transform((val) => parseInt(val, 10))
      .default('5000'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    REDIS_URL: z.string().default('redis://127.0.0.1:6379'),

    // Authentication
    JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters long'),
    JWT_EXPIRES_IN: z.string().default('8h'),
    JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters long'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

    // Storage
    STORAGE_PROVIDER: z.enum(['LOCAL', 'S3', 'GCS', 'AZURE']).default('LOCAL'),
    UPLOAD_DIR: z.string().default('./uploads'),
    MAX_VIDEO_SIZE_MB: z
      .string()
      .transform((val) => parseInt(val, 10))
      .default('100'),
    MAX_AUDIO_SIZE_MB: z
      .string()
      .transform((val) => parseInt(val, 10))
      .default('50'),

    // AWS S3 (optional — required when STORAGE_PROVIDER=S3)
    AWS_REGION: z.string().optional(),
    AWS_ACCESS_KEY_ID: z.string().optional(),
    AWS_SECRET_ACCESS_KEY: z.string().optional(),
    AWS_S3_BUCKET: z.string().optional(),

    // Google Cloud Storage (optional — required when STORAGE_PROVIDER=GCS)
    GCS_PROJECT_ID: z.string().optional(),
    GCS_BUCKET: z.string().optional(),
    GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),

    // Azure Blob Storage (optional — required when STORAGE_PROVIDER=AZURE)
    AZURE_STORAGE_ACCOUNT_NAME: z.string().optional(),
    AZURE_STORAGE_ACCOUNT_KEY: z.string().optional(),
    AZURE_STORAGE_CONTAINER: z.string().optional(),

    // Security
    CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:5174'),
    RATE_LIMIT_WINDOW_MS: z
      .string()
      .transform((val) => parseInt(val, 10))
      .default('900000'),
    RATE_LIMIT_MAX: z
      .string()
      .transform((val) => parseInt(val, 10))
      .default('100'),

    // AI
    AI_PROVIDER: z.enum(['DEFAULT', 'GEMINI', 'OPENAI', 'AZURE', 'LOCAL_ONNX']).default('DEFAULT'),

    // Logging
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  })
  .superRefine((data, ctx) => {
    const isProduction = data.NODE_ENV === 'production' || data.NODE_ENV === 'staging';

    // Production: secrets must not be placeholder values
    if (isProduction) {
      const placeholders = ['change-this-to-a-long-random-string', 'fallback-enterprise-secret-key-examprep'];

      if (placeholders.includes(data.JWT_SECRET)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'JWT_SECRET must not be a placeholder value in production/staging.',
          path: ['JWT_SECRET'],
        });
      }

      if (placeholders.includes(data.JWT_REFRESH_SECRET)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'JWT_REFRESH_SECRET must not be a placeholder value in production/staging.',
          path: ['JWT_REFRESH_SECRET'],
        });
      }
    }

    // Storage-provider-specific required fields
    if (data.STORAGE_PROVIDER === 'S3' && !data.AWS_S3_BUCKET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'AWS_S3_BUCKET is required when STORAGE_PROVIDER=S3',
        path: ['AWS_S3_BUCKET'],
      });
    }

    if (data.STORAGE_PROVIDER === 'GCS' && !data.GCS_BUCKET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'GCS_BUCKET is required when STORAGE_PROVIDER=GCS',
        path: ['GCS_BUCKET'],
      });
    }

    if (data.STORAGE_PROVIDER === 'AZURE' && (!data.AZURE_STORAGE_ACCOUNT_NAME || !data.AZURE_STORAGE_CONTAINER)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_CONTAINER are required when STORAGE_PROVIDER=AZURE',
        path: ['AZURE_STORAGE_ACCOUNT_NAME'],
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[ENV] Fatal: Environment validation failed:');
  parsed.error.errors.forEach((e) => {
    console.error(`  [${e.path.join('.')}] ${e.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;
