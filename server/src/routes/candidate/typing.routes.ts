import { Router } from 'express';
import { typingController } from '../../controllers/typing.controller';
import { authenticate } from '../../middleware/authenticate';

export const candidateTypingRouter = Router();

candidateTypingRouter.use(authenticate);

// REST API for Typing Module
candidateTypingRouter.post('/:attemptId/start', typingController.startTyping);
candidateTypingRouter.post('/:attemptId/autosave', typingController.autosaveDraft);
candidateTypingRouter.post('/:attemptId/submit', typingController.finishTyping);
candidateTypingRouter.post('/:attemptId/finish', typingController.finishTyping);
