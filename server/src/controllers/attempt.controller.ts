import { Request, Response } from 'express';
import { attemptService } from '../services/attempt.service';
import { successResponse } from '../utils/response';

export class AttemptController {
  async createAttempt(req: Request, res: Response): Promise<Response> {
    const attempt = await attemptService.createOrGetAttempt(req.user!.userId, req.body.examId);
    return successResponse(res, attempt, 201);
  }

  async getAttempt(req: Request, res: Response): Promise<Response> {
    const attempt = await attemptService.getAttemptState(req.user!.userId, req.params.id);
    return successResponse(res, attempt);
  }

  async startSection(req: Request, res: Response): Promise<Response> {
    const result = await attemptService.startSection(req.user!.userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }

  async submitSection(req: Request, res: Response): Promise<Response> {
    const result = await attemptService.submitSection(req.user!.userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }

  async getTimerSync(req: Request, res: Response): Promise<Response> {
    const result = await attemptService.getTimerSync(req.user!.userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }
}

export const attemptController = new AttemptController();
