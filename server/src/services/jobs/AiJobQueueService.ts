import { Job } from 'bullmq';
import { getAiReportQueue, AiReportJobData } from './queues';
import { finalReportAiService } from '../ai/finalReportAi.service';
import { logger } from '../../utils/logger';

export interface JobStatusResult {
  jobId: string;
  attemptId: string;
  type: 'GENERATE_FINAL_REPORT';
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'UNKNOWN';
  progress: number | object;
  attempts: number;
  error?: string;
  queuedAt?: string;
  completedAt?: string;
}

/**
 * Wraps BullMQ to provide a clean interface for enqueueing and monitoring
 * AI background jobs. If Redis is unavailable, falls back to inline synchronous evaluation.
 */
export class AiJobQueueService {
  /**
   * Enqueues an AI report generation job.
   * Fallback: If Redis is offline, executes report generation inline synchronously.
   */
  public async enqueueAiReportJob(attemptId: string): Promise<JobStatusResult> {
    const jobId = `ai-report-${attemptId}`;
    const queue = getAiReportQueue();

    // FALLBACK: When Redis/BullMQ is offline, execute AI evaluation inline
    if (!queue) {
      logger.info(`[AiJobQueue] Redis unavailable. Executing AI report job inline for attempt: ${attemptId}`);
      try {
        const result = await finalReportAiService.generateOrGetReport(attemptId);
        return {
          jobId,
          attemptId,
          type: 'GENERATE_FINAL_REPORT',
          status: 'COMPLETED',
          progress: 100,
          attempts: 1,
          completedAt: new Date().toISOString(),
        };
      } catch (err: any) {
        logger.error(`[AiJobQueue] Inline AI evaluation failed for attempt ${attemptId}:`, err.message);
        return {
          jobId,
          attemptId,
          type: 'GENERATE_FINAL_REPORT',
          status: 'FAILED',
          progress: 0,
          attempts: 1,
          error: err.message,
        };
      }
    }

    // BullMQ logic when Redis is online
    const existingJob = await queue.getJob(jobId);
    if (existingJob) {
      const state = await existingJob.getState();
      if (state === 'active' || state === 'completed' || state === 'waiting') {
        logger.info(`[AiJobQueue] Deduplication: Job ${jobId} already exists in state: ${state}`);
        return this.mapJobToStatus(existingJob, state, attemptId);
      }
    }

    const job = await queue.add(
      'generate-final-report',
      { attemptId } satisfies AiReportJobData,
      {
        jobId,
        delay: 0,
      }
    );

    logger.info(`[AiJobQueue] Enqueued AI report job ${job.id} for attempt: ${attemptId}`);

    return {
      jobId: job.id || jobId,
      attemptId,
      type: 'GENERATE_FINAL_REPORT',
      status: 'QUEUED',
      progress: 0,
      attempts: 0,
      queuedAt: new Date().toISOString(),
    };
  }

  public async getJobStatus(jobId: string): Promise<JobStatusResult | null> {
    const queue = getAiReportQueue();
    if (!queue) {
      const attemptId = jobId.replace('ai-report-', '');
      return {
        jobId,
        attemptId,
        type: 'GENERATE_FINAL_REPORT',
        status: 'COMPLETED',
        progress: 100,
        attempts: 1,
        completedAt: new Date().toISOString(),
      };
    }

    const job = await queue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();
    const attemptId = job.data.attemptId;

    return this.mapJobToStatus(job, state, attemptId);
  }

  public async cancelJob(jobId: string): Promise<boolean> {
    const queue = getAiReportQueue();
    if (!queue) return true;

    const job = await queue.getJob(jobId);
    if (!job) return false;

    const state = await job.getState();
    if (state === 'waiting' || state === 'delayed') {
      await job.remove();
      logger.info(`[AiJobQueue] Cancelled job ${jobId}`);
      return true;
    }

    return false;
  }

  private mapJobToStatus(
    job: Job<AiReportJobData>,
    state: string,
    attemptId: string
  ): JobStatusResult {
    const statusMap: Record<string, JobStatusResult['status']> = {
      waiting: 'QUEUED',
      delayed: 'QUEUED',
      active: 'PROCESSING',
      completed: 'COMPLETED',
      failed: 'FAILED',
      prioritized: 'QUEUED',
      unknown: 'UNKNOWN',
    };

    return {
      jobId: job.id || '',
      attemptId,
      type: 'GENERATE_FINAL_REPORT',
      status: statusMap[state] ?? 'UNKNOWN',
      progress: typeof job.progress === 'number' || typeof job.progress === 'object' ? job.progress : 0,
      attempts: job.attemptsMade,
      error: job.failedReason,
      queuedAt: job.timestamp ? new Date(job.timestamp).toISOString() : undefined,
      completedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : undefined,
    };
  }
}

export const aiJobQueueService = new AiJobQueueService();
