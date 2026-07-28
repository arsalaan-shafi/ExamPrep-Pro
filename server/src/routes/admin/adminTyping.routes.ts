import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminTypingPromptsRouter = Router();

adminTypingPromptsRouter.get('/', asyncHandler(adminController.getTypingPrompts.bind(adminController)));
adminTypingPromptsRouter.post('/', asyncHandler(adminController.createTypingPrompt.bind(adminController)));
adminTypingPromptsRouter.put('/:id', asyncHandler(adminController.updateTypingPrompt.bind(adminController)));
adminTypingPromptsRouter.delete('/:id', asyncHandler(adminController.deleteTypingPrompt.bind(adminController)));
