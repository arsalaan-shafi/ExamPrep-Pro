import { Queue } from 'bullmq';
import { getRedisClient, isRedisOnline } from '../../lib/redis';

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

let aiReportQueueInstance: Queue<AiReportJobData> | null = null;

/**
 * Lazy queue getter — creates Queue instance only if Redis is online.
 * Returns null in standalone development mode without throwing or error-looping.
 */
export function getAiReportQueue(): Queue<AiReportJobData> | null {
  if (aiReportQueueInstance) return aiReportQueueInstance;

  if (!isRedisOnline()) {
    return null;
  }

  const client = getRedisClient();
  if (!client) return null;

  try {
    aiReportQueueInstance = new Queue<AiReportJobData>(QUEUE_NAMES.AI_REPORT, {
      connection: client,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: {
          count: 100,
          age: 3600,
        },
        removeOnFail: {
          count: 50,
          age: 86400,
        },
      },
    });

    aiReportQueueInstance.on('error', (err) => {
      const { logger } = require('../../utils/logger');
      logger.error('[BullMQ] aiReportQueue error:', err.message);
    });

    return aiReportQueueInstance;
  } catch {
    return null;
  }
}
