import { Router } from 'express';
import { adminController } from '../../controllers/admin.controller';
import { validateBody, validateParams } from '../../middleware/validateBody';
import { createExamSchema } from '../../validators/exam.validators';
import { uuidParamSchema } from '../../validators/common.validators';
import { asyncHandler } from '../../utils/asyncHandler';

export const adminExamsRouter = Router();

adminExamsRouter.get('/', asyncHandler(adminController.getExams.bind(adminController)));
adminExamsRouter.post('/', validateBody(createExamSchema), asyncHandler(adminController.createExam.bind(adminController)));
adminExamsRouter.put('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.updateExam.bind(adminController)));
adminExamsRouter.delete('/:id', validateParams(uuidParamSchema), asyncHandler(adminController.deleteExam.bind(adminController)));
