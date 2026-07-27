import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { validateParams } from '../../middleware/validateBody';
import { uuidParamSchema } from '../../validators/common.validators';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminSectionsRouter = Router();

adminSectionsRouter.post('/', asyncHandler(adminController.createSection.bind(adminController)));
adminSectionsRouter.put('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.updateSection.bind(adminController)));
adminSectionsRouter.delete('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.deleteSection.bind(adminController)));
