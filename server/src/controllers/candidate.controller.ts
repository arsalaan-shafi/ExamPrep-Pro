import { Request, Response } from 'express';
import { examService } from '../services/exam.service';
import { successResponse } from '../utils/response';

export class CandidateController {
  async getExams(req: Request, res: Response): Promise<Response> {
    const exams = await examService.getCandidateExams(req.user!.userId);
    return successResponse(res, exams);
  }

  async getExamById(req: Request, res: Response): Promise<Response> {
    const exam = await examService.getCandidateExamById(req.user!.userId, req.params.id);
    return successResponse(res, exam);
  }
}

export const candidateController = new CandidateController();
