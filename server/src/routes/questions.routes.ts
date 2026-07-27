import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { successResponse } from '../utils/response';

export const questionsRouter = Router();

questionsRouter.get('/:id', asyncHandler(async (req, res) => {
  return successResponse(res, { id: req.params.id, message: 'Question route skeleton' });
}));
