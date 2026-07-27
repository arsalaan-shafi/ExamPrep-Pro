import { Router } from 'express';
import { responseController } from '../controllers/response.controller';
import { authenticate } from '../middleware/authenticate';
import { validateBody } from '../middleware/validateBody';
import { uploadVideo, uploadAudio } from '../config/multer';
import { sjtResponseSchema } from '../validators/response.validators';
import { asyncHandler } from '../utils/asyncHandler';
import { z } from 'zod';

export const responsesRouter = Router();

responsesRouter.use(authenticate);

const numericalResponseSchema = z.object({
  attemptId: z.string().uuid(),
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid(),
});

responsesRouter.post('/sjt', validateBody(sjtResponseSchema), asyncHandler(responseController.saveSJT.bind(responseController)));
responsesRouter.post('/numerical', validateBody(numericalResponseSchema), asyncHandler(responseController.saveNumerical.bind(responseController)));
responsesRouter.post('/video', uploadVideo.single('file'), asyncHandler(responseController.saveVideo.bind(responseController)));
responsesRouter.post('/spoken', uploadAudio.single('file'), asyncHandler(responseController.saveSpoken.bind(responseController)));
