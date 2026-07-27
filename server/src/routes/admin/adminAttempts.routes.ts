import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { validateParams } from '../../middleware/validateBody';
import { uuidParamSchema } from '../../validators/common.validators';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminAttemptsRouter = Router();

adminAttemptsRouter.get('/', asyncHandler(adminController.getAttempts.bind(adminController)));
adminAttemptsRouter.get('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.getAttemptDetails.bind(adminController)));
