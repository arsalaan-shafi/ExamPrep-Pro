import { Worker, Job } from 'bullmq';
import { finalReportAiService } from '../../ai/finalReportAi.service';
import { logger } from '../../../utils/logger';
import { getRedisClient, isRedisOnline } from '../../../lib/redis';
import { AiReportJobData, QUEUE_NAMES } from '../queues';

let aiReportWorker: Worker<AiReportJobData> | null = null;

/**
 * Creates and returns the BullMQ worker for AI report generation.
 * Safely skips startup if Redis is unavailable in development mode.
 */
export async function createAiReportWorker(): Promise<Worker<AiReportJobData> | null> {
  if (aiReportWorker) return aiReportWorker;

  if (!isRedisOnline()) {
    logger.info('[BullMQ Worker] Worker startup skipped — Redis is offline.');
    return null;
  }

  const client = getRedisClient();
  if (!client) return null;

  try {
    aiReportWorker = new Worker<AiReportJobData>(
      QUEUE_NAMES.AI_REPORT,
      async (job: Job<AiReportJobData>) => {
        const { attemptId } = job.data;
        logger.info(`[BullMQ Worker] Processing AI report job ${job.id} for attempt: ${attemptId}`);

        await job.updateProgress(10);

        const result = await finalReportAiService.generateOrGetReport(attemptId);

        await job.updateProgress(100);
        logger.info(`[BullMQ Worker] Completed AI report job ${job.id} for attempt: ${attemptId}. Score: ${result.overallScore}`);

        return { attemptId, overallScore: result.overallScore, status: 'COMPLETED' };
      },
      {
        connection: client,
        concurrency: 5,
        limiter: {
          max: 10,
          duration: 60000,
        },
      }
    );

    aiReportWorker.on('completed', (job) => {
      logger.info(`[BullMQ Worker] Job ${job.id} completed for attempt: ${job.data.attemptId}`);
    });

    aiReportWorker.on('failed', (job, err) => {
      logger.error(`[BullMQ Worker] Job ${job?.id} failed for attempt: ${job?.data?.attemptId}. Error: ${err.message}`);
    });

    aiReportWorker.on('error', (err) => {
      logger.error('[BullMQ Worker] Worker-level error:', err.message);
    });

    aiReportWorker.on('stalled', (jobId) => {
      logger.warn(`[BullMQ Worker] Job ${jobId} stalled — will be retried.`);
    });

    logger.info('[BullMQ Worker] AI Report Worker started and listening.');
    return aiReportWorker;
  } catch (err: any) {
    logger.warn('[BullMQ Worker] Worker creation failed:', err.message);
    return null;
  }
}

/**
 * Gracefully shuts down the BullMQ worker, draining active jobs first.
 */
export async function shutdownAiReportWorker(): Promise<void> {
  if (aiReportWorker) {
    logger.info('[BullMQ Worker] Graceful shutdown initiated — draining active jobs...');
    try {
      await aiReportWorker.close();
    } catch {
      // ignore
    }
    aiReportWorker = null;
    logger.info('[BullMQ Worker] Worker shut down cleanly.');
  }
}
