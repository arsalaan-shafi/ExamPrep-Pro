import { Job } from 'bullmq';
import { aiReportQueue, AiReportJobData } from './queues';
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
 * AI background jobs. All state is persisted in Redis — survives server restarts.
 */
export class AiJobQueueService {
  /**
   * Enqueues an AI report generation job.
   * Deduplication: BullMQ jobId ensures only one job per attempt exists.
   * Non-blocking: returns immediately with job reference.
   */
  public async enqueueAiReportJob(attemptId: string): Promise<JobStatusResult> {
    const jobId = `ai-report-${attemptId}`;

    // Check if an active/completed job already exists (deduplication)
    const existingJob = await aiReportQueue.getJob(jobId);
    if (existingJob) {
      const state = await existingJob.getState();
      if (state === 'active' || state === 'completed' || state === 'waiting') {
        logger.info(`[AiJobQueue] Deduplication: Job ${jobId} already exists in state: ${state}`);
        return this.mapJobToStatus(existingJob, state, attemptId);
      }
    }

    // Enqueue the job with deduplication via explicit jobId
    const job = await aiReportQueue.add(
      'generate-final-report',
      { attemptId } satisfies AiReportJobData,
      {
        jobId,
        delay: 0, // Immediate processing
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

  /**
   * Returns current job status from Redis (persisted across restarts).
   */
  public async getJobStatus(jobId: string): Promise<JobStatusResult | null> {
    const job = await aiReportQueue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();
    const attemptId = job.data.attemptId;

    return this.mapJobToStatus(job, state, attemptId);
  }

  /**
   * Cancels a queued or delayed job. Cannot cancel active jobs mid-execution.
   */
  public async cancelJob(jobId: string): Promise<boolean> {
    const job = await aiReportQueue.getJob(jobId);
    if (!job) return false;

    const state = await job.getState();
    if (state === 'waiting' || state === 'delayed') {
      await job.remove();
      logger.info(`[AiJobQueue] Cancelled job ${jobId}`);
      return true;
    }

    logger.warn(`[AiJobQueue] Cannot cancel job ${jobId} in state: ${state}`);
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
