import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger';

/**
 * Creates a rate limiter store.
 * In production: uses Redis for cross-replica consistency.
 * In development/test: uses in-memory store (safe for single-instance dev).
 */
function createRateLimitStore() {
  if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging') {
    try {
      // Lazy-load to avoid crashes when Redis is not configured in dev/test
      const { RedisStore } = require('rate-limit-redis');
      const { getRedisClient } = require('../lib/redis');
      return new RedisStore({
        sendCommand: (...args: string[]) => getRedisClient().call(...args),
        prefix: 'rl:',
      });
    } catch (err: any) {
      logger.error('[RateLimit] Failed to initialize Redis store — falling back to memory:', err.message);
      // In production, this is a critical failure — log clearly
      if (process.env.NODE_ENV === 'production') {
        logger.error('[RateLimit] CRITICAL: Redis store unavailable in production. Rate limiting is NOT cluster-safe.');
      }
      return undefined; // Falls back to default in-memory store
    }
  }
  return undefined; // In-memory for development and testing
}

const rateLimitStore = createRateLimitStore();

/**
 * Authentication route rate limiter.
 * Limits login/refresh attempts to 30 per 15 minutes per IP.
 * Redis-backed in production for cross-replica enforcement.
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
  skip: (req) => process.env.NODE_ENV === 'test', // Skip in test environment
});

/**
 * Proctoring event rate limiter.
 * Allows higher frequency (120/minute) during active assessments.
 * Redis-backed in production for cross-replica enforcement.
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
 * Does NOT log body contents to prevent PII leakage.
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
