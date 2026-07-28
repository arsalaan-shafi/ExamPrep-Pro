import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger';

/**
 * Creates a rate limiter store.
 * In production/staging with Redis online: uses RedisStore for cluster consistency.
 * In development / offline Redis: uses default in-memory store.
 */
function createRateLimitStore() {
  if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging') {
    try {
      const { isRedisOnline, getRedisClient } = require('../lib/redis');
      if (!isRedisOnline()) return undefined;
      const client = getRedisClient();
      if (!client) return undefined;

      const { RedisStore } = require('rate-limit-redis');
      return new RedisStore({
        sendCommand: (...args: string[]) => client.call(...args),
        prefix: 'rl:',
      });
    } catch (err: any) {
      logger.error('[RateLimit] Failed to initialize Redis store — falling back to memory:', err.message);
      return undefined;
    }
  }
  return undefined; // In-memory store for development and testing
}

const rateLimitStore = createRateLimitStore();

/**
 * Authentication route rate limiter.
 * Limits login/refresh attempts to 30 per 15 minutes per IP.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  store: rateLimitStore,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many authentication attempts. Please try again in 15 minutes.',
    },
  },
  skip: (req) => process.env.NODE_ENV === 'test',
});

/**
 * Proctoring event rate limiter.
 * Allows higher frequency (120/minute) during active assessments.
 */
export const proctoringRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  store: rateLimitStore,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Proctoring event rate limit exceeded.',
    },
  },
  skip: (req) => process.env.NODE_ENV === 'test',
});

/**
 * Input sanitization middleware.
 * Trims strings and removes dangerous HTML script tags from request body/query.
 */
export function inputSanitizer(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizeObject(req.query);
  }
  next();
}

function sanitizeObject(obj: any) {
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitizeObject(obj[key]);
    }
  }
}
