import dotenv from 'dotenv';
dotenv.config();

export interface AppConfig {
  env: 'development' | 'testing' | 'staging' | 'production';
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  aiProvider: 'DEFAULT' | 'GEMINI' | 'OPENAI' | 'AZURE' | 'LOCAL_ONNX';
  storageProvider: 'LOCAL' | 'S3' | 'GCS' | 'AZURE';
  redisUrl: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  security: {
    corsOrigin: string | string[];
    rateLimitWindowMs: number;
    rateLimitMax: number;
  };
}

const env = (process.env.NODE_ENV || 'development') as AppConfig['env'];

// ─── FAIL-FAST: No fallback secrets in production ───────────────────────────
if (env === 'production') {
  const required = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL', 'REDIS_URL'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `[Config] FATAL: Missing required environment variables in production: ${missing.join(', ')}. ` +
      'Server startup aborted.'
    );
  }

  if (process.env.JWT_SECRET === 'change-this-to-a-long-random-string' ||
      process.env.JWT_REFRESH_SECRET === 'change-this-to-a-long-random-string') {
    throw new Error(
      '[Config] FATAL: Default placeholder JWT secrets detected in production. ' +
      'Generate cryptographically secure secrets and set them as environment variables.'
    );
  }

  if (!process.env.CORS_ORIGIN || process.env.CORS_ORIGIN === '*') {
    throw new Error(
      '[Config] FATAL: Wildcard CORS_ORIGIN (*) is not permitted in production. ' +
      'Set CORS_ORIGIN to your exact application domain(s).'
    );
  }

  if (process.env.STORAGE_PROVIDER === 'LOCAL') {
    throw new Error(
      '[Config] FATAL: LOCAL storage provider is not allowed in production. ' +
      'Set STORAGE_PROVIDER to S3, GCS, or AZURE.'
    );
  }
}

// ─── Parse CORS origin (supports comma-separated list of domains) ────────────
function parseCorsOrigin(raw?: string): string | string[] {
  if (!raw) return 'http://localhost:5173';
  if (raw.includes(',')) return raw.split(',').map((s) => s.trim());
  return raw;
}

export const config: AppConfig = {
  env,
  port: parseInt(process.env.PORT || '5000', 10),
  // No fallback — env.ts Zod schema enforces presence. Config reads from validated env.
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  aiProvider: (process.env.AI_PROVIDER || 'DEFAULT') as AppConfig['aiProvider'],
  storageProvider: (process.env.STORAGE_PROVIDER || 'LOCAL') as AppConfig['storageProvider'],
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  logLevel: (process.env.LOG_LEVEL || 'info') as AppConfig['logLevel'],
  security: {
    corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
};
