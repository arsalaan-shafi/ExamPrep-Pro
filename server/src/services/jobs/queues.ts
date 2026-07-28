import { Queue } from 'bullmq';
import { getRedisClient } from '../../lib/redis';

/**
 * Shared BullMQ connection options — uses the singleton IORedis client.
 * maxRetriesPerRequest: null is required by BullMQ.
 */
export const bullmqConnection = { connection: getRedisClient() };

/**
 * Job data shapes
 */
export interface AiReportJobData {
  attemptId: string;
}

/**
 * Queue names — centralised to prevent typo drift.
 */
export const QUEUE_NAMES = {
  AI_REPORT: 'ai-report',
} as const;

/**
 * AI Report Generation Queue
 * Configured with:
 * - Persistent jobs (Redis-backed)
 * - 3 attempts with exponential backoff
 * - Dead-letter via BullMQ failed set
 * - Auto-cleanup of completed/failed jobs to prevent memory growth
 */
export const aiReportQueue = new Queue<AiReportJobData>(QUEUE_NAMES.AI_REPORT, {
  connection: getRedisClient(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000, // 2s, 4s, 8s
    },
    removeOnComplete: {
      count: 100,  // keep last 100 completed jobs
      age: 3600,   // max 1 hour
    },
    removeOnFail: {
      count: 50,   // keep last 50 failed jobs
      age: 86400,  // max 24 hours for debugging
    },
  },
});

aiReportQueue.on('error', (err) => {
  const { logger } = require('../../utils/logger');
  logger.error('[BullMQ] aiReportQueue error:', err.message);
});
