import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { validateParams } from '../../middleware/validateBody';
import { uuidParamSchema } from '../../validators/common.validators';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminUsersRouter = Router();

adminUsersRouter.get('/', asyncHandler(adminController.getUsers.bind(adminController)));
adminUsersRouter.post('/', asyncHandler(adminController.createUser.bind(adminController)));
adminUsersRouter.delete('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.deleteUser.bind(adminController)));
