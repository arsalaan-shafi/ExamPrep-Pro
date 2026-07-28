import { Router } from 'express';
import { proctoringController } from '../controllers/proctoring.controller';
import { authenticate } from '../middleware/authenticate';
import { validateBody, validateParams } from '../middleware/validateBody';
import { proctoringEventSchema, batchProctoringEventsSchema } from '../validators/proctoring.validators';
import { attemptParamSchema } from '../validators/common.validators';

export const proctoringRouter = Router();

proctoringRouter.use(authenticate);

// Single event — validated against proctoringEventSchema
proctoringRouter.post(
  '/:attemptId/event',
  validateParams(attemptParamSchema),
  validateBody(proctoringEventSchema),
  proctoringController.logEvent
);

// Batch events — up to 50 events per request (10-second client-side batching)
proctoringRouter.post(
  '/:attemptId/events/batch',
  validateParams(attemptParamSchema),
  validateBody(batchProctoringEventsSchema),
  proctoringController.batchLogEvents
);

// Get integrity summary with paginated timeline
proctoringRouter.get(
  '/:attemptId/integrity',
  validateParams(attemptParamSchema),
  proctoringController.getIntegritySummary
);
