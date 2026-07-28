import { Redis } from 'ioredis';
import { logger } from '../utils/logger';

let redisClient: Redis | null = null;
let isRedisChecked = false;
let isRedisAvailable = false;

/**
 * Probes whether Redis is running and reachable.
 * Non-blocking, soft-fail in development mode so dev server starts without Docker/Redis.
 */
export async function checkRedisAvailability(): Promise<boolean> {
  if (isRedisChecked) return isRedisAvailable;

  if (process.env.ENABLE_REDIS === 'false') {
    logger.info('[Redis] Redis explicitly disabled via ENABLE_REDIS=false.');
    isRedisChecked = true;
    isRedisAvailable = false;
    return false;
  }

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  const testClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    connectTimeout: 1000,
    lazyConnect: true,
    retryStrategy: () => null, // Do not retry automatically during test probe
  });

  try {
    await testClient.connect();
    await testClient.ping();
    await testClient.quit();
    isRedisAvailable = true;
    logger.info('[Redis] Redis server detected and available.');
  } catch (err: any) {
    isRedisAvailable = false;
    if (process.env.NODE_ENV === 'production') {
      logger.error('[Redis] FATAL: Redis connection failed in production:', err.message);
    } else {
      logger.warn(`[Redis] Connection unavailable (${err.message}). BullMQ workers & queues disabled — running in standalone development mode.`);
    }
  } finally {
    isRedisChecked = true;
  }

  return isRedisAvailable;
}

export function isRedisOnline(): boolean {
  return isRedisAvailable;
}

export function getRedisClient(): Redis | null {
  if (!isRedisAvailable && isRedisChecked) {
    return null;
  }

  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy: (times) => {
      // In development, stop retrying after 2 failed attempts to prevent log noise
      if (process.env.NODE_ENV !== 'production' && times > 2) {
        return null;
      }
      return Math.min(times * 500, 2000);
    },
  });

  redisClient.on('connect', () => {
    logger.info('[Redis] Connection established.');
  });

  redisClient.on('error', (err) => {
    if (isRedisAvailable || process.env.NODE_ENV === 'production') {
      logger.error('[Redis] Connection error:', err.message);
    }
  });

  redisClient.on('close', () => {
    // Silent on close in dev mode
  });

  return redisClient;
}

export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      // ignore
    }
    redisClient = null;
    logger.info('[Redis] Connection gracefully closed.');
  }
}
