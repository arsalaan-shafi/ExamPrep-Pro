import { Router } from 'express';
import { readingController } from '../../controllers/reading.controller';
import { authenticate } from '../../middleware/authenticate';

export const candidateReadingRouter = Router();

candidateReadingRouter.use(authenticate);

// REST API for Reading Module
candidateReadingRouter.get('/passage', readingController.getRandomPassage);
candidateReadingRouter.get('/:attemptId/passage', readingController.getRandomPassage);
candidateReadingRouter.post('/:attemptId/answer', readingController.saveAnswer);
candidateReadingRouter.post('/:attemptId/submit', readingController.submitPassage);
