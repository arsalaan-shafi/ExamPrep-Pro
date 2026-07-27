import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminQuestionsRouter = Router();

adminQuestionsRouter.post('/video', asyncHandler(adminController.createVideoQuestion.bind(adminController)));
adminQuestionsRouter.post('/sjt', asyncHandler(adminController.createSJTQuestion.bind(adminController)));
adminQuestionsRouter.post('/numerical', asyncHandler(adminController.createNumQuestion.bind(adminController)));
adminQuestionsRouter.post('/spoken', asyncHandler(adminController.createSpokenQuestion.bind(adminController)));
