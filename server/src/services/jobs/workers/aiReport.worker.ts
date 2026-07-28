import { Worker, Job } from 'bullmq';
import { finalReportAiService } from '../../ai/finalReportAi.service';
import { logger } from '../../../utils/logger';
import { getRedisClient } from '../../../lib/redis';
import { AiReportJobData, QUEUE_NAMES } from '../queues';

let aiReportWorker: Worker<AiReportJobData> | null = null;

/**
 * Creates and returns the BullMQ worker for AI report generation.
 * Must be started once at server startup and shut down gracefully on SIGTERM/SIGINT.
 */
export function createAiReportWorker(): Worker<AiReportJobData> {
  if (aiReportWorker) return aiReportWorker;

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
      connection: getRedisClient(),
      concurrency: 5, // Process up to 5 AI reports simultaneously
      limiter: {
        max: 10,
        duration: 60000, // Max 10 jobs per minute to prevent AI API overload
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
}

/**
 * Gracefully shuts down the BullMQ worker, draining active jobs first.
 */
export async function shutdownAiReportWorker(): Promise<void> {
  if (aiReportWorker) {
    logger.info('[BullMQ Worker] Graceful shutdown initiated — draining active jobs...');
    await aiReportWorker.close();
    aiReportWorker = null;
    logger.info('[BullMQ Worker] Worker shut down cleanly.');
  }
}
