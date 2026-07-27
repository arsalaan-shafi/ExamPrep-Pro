import { Router } from 'express';
import { attemptController } from '../controllers/attempt.controller';
import { authenticate } from '../middleware/authenticate';
import { validateBody, validateParams } from '../middleware/validateBody';
import { createAttemptSchema } from '../validators/attempt.validators';
import { uuidParamSchema } from '../validators/common.validators';
import { asyncHandler } from '../utils/asyncHandler';

export const attemptsRouter = Router();

attemptsRouter.use(authenticate);

attemptsRouter.post('/', validateBody(createAttemptSchema), asyncHandler(attemptController.createAttempt.bind(attemptController)));
attemptsRouter.get('/:id', validateParams(uuidParamSchema), asyncHandler(attemptController.getAttempt.bind(attemptController)));
attemptsRouter.post('/:id/sections/:sectionId/start', asyncHandler(attemptController.startSection.bind(attemptController)));
attemptsRouter.post('/:id/sections/:sectionId/submit', asyncHandler(attemptController.submitSection.bind(attemptController)));
attemptsRouter.get('/:id/sections/:sectionId/timer-sync', asyncHandler(attemptController.getTimerSync.bind(attemptController)));
