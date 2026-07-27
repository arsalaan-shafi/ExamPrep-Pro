import { Router } from 'express';
import { questionController } from '../controllers/question.controller';
import { authenticate } from '../middleware/authenticate';
import { validateParams } from '../middleware/validateBody';
import { uuidParamSchema } from '../validators/common.validators';
import { asyncHandler } from '../utils/asyncHandler';

export const sectionsRouter = Router();

sectionsRouter.use(authenticate);

sectionsRouter.get('/:id/questions', validateParams(uuidParamSchema), asyncHandler(questionController.getSectionQuestions.bind(questionController)));
