import { Redis } from 'ioredis';
import { logger } from '../utils/logger';

let redisClient: Redis | null = null;

export function getRedisClient(): Redis {
  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
    lazyConnect: false,
  });

  redisClient.on('connect', () => {
    logger.info('[Redis] Connection established.');
  });

  redisClient.on('error', (err) => {
    logger.error('[Redis] Connection error:', err.message);
  });

  redisClient.on('close', () => {
    logger.warn('[Redis] Connection closed.');
  });

  return redisClient;
}

export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('[Redis] Connection gracefully closed.');
  }
}
