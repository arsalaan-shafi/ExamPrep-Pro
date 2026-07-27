import { env } from './env';

export const config = {
  env: env.NODE_ENV,
  port: env.PORT,
  dbUrl: env.DATABASE_URL,
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET || env.JWT_SECRET,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },
  upload: {
    dir: env.UPLOAD_DIR,
    maxVideoSize: env.MAX_VIDEO_SIZE_MB * 1024 * 1024,
    maxAudioSize: env.MAX_AUDIO_SIZE_MB * 1024 * 1024,
  },
  security: {
    corsOrigin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    rateLimitWindowMs: env.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: env.RATE_LIMIT_MAX,
  },
};
