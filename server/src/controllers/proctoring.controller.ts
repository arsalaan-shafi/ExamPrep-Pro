import { Request, Response } from 'express';
import { integrityEngineService } from '../services/ai/integrityEngine.service';
import { asyncHandler } from '../utils/asyncHandler';
import { successResponse } from '../utils/response';

export class ProctoringController {
  /**
   * Log a single proctoring observation event.
   * Body is pre-validated via proctoringEventSchema in the router.
   */
  logEvent = asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const { eventType, details, metadata } = req.body;

    const data = await integrityEngineService.logObservationEvent(
      attemptId,
      eventType,
      details,
      metadata
    );

    return successResponse(res, data, 201);
  });

  /**
   * Batch log multiple proctoring observation events in a single request.
   * Supports 10-second client-side batching to reduce HTTP overhead.
   * Body is pre-validated via batchProctoringEventsSchema in the router.
   */
  batchLogEvents = asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const { events } = req.body as { events: Array<{ eventType: string; details?: string; metadata?: any }> };

    const results = await integrityEngineService.logBatchObservationEvents(attemptId, events);

    return successResponse(res, {
      processed: results.length,
      events: results,
    }, 201);
  });

  /**
   * Get integrity summary for an attempt.
   * Includes paginated timeline and computed risk level.
   */
  getIntegritySummary = asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const data = await integrityEngineService.evaluateIntegritySummary(attemptId);
    return successResponse(res, data);
  });
}

export const proctoringController = new ProctoringController();
