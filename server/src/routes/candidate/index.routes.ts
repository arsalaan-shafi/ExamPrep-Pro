import { Router } from 'express';
import { candidateController } from '../../controllers/candidate.controller';
import { authenticate } from '../../middleware/authenticate';
import { asyncHandler } from '../../utils/asyncHandler';
import { validateParams } from '../../middleware/validateBody';
import { uuidParamSchema } from '../../validators/common.validators';

export const candidateRouter = Router();

candidateRouter.use(authenticate);

candidateRouter.get('/exams', asyncHandler(candidateController.getExams.bind(candidateController)));
candidateRouter.get('/exams/:id', validateParams(uuidParamSchema), asyncHandler(candidateController.getExamById.bind(candidateController)));
