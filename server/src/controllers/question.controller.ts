import { Request, Response } from 'express';
import { questionService } from '../services/question.service';
import { successResponse } from '../utils/response';

export class QuestionController {
  async getSectionQuestions(req: Request, res: Response): Promise<Response> {
    const result = await questionService.getSectionQuestions(req.params.id);
    return successResponse(res, result);
  }
}

export const questionController = new QuestionController();
