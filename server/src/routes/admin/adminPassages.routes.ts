import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminPassagesRouter = Router();

adminPassagesRouter.get('/', asyncHandler(adminController.getPassages.bind(adminController)));
adminPassagesRouter.post('/', asyncHandler(adminController.createPassage.bind(adminController)));
adminPassagesRouter.put('/:id', asyncHandler(adminController.updatePassage.bind(adminController)));
adminPassagesRouter.delete('/:id', asyncHandler(adminController.deletePassage.bind(adminController)));
