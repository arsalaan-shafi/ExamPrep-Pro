import { Request, Response } from 'express';
import { attemptService } from '../services/attempt.service';
import { successResponse } from '../utils/response';

function getUserId(req: Request): string {
  return (req.user as any)?.userId || (req.user as any)?.id;
}

export class AttemptController {
  async createAttempt(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const attempt = await attemptService.createOrGetAttempt(userId, req.body.examId);
    return successResponse(res, attempt, 201);
  }

  async getAttempt(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const attempt = await attemptService.getAttemptState(userId, req.params.id);
    return successResponse(res, attempt);
  }

  async startSection(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.startSection(userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }

  async submitSection(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.submitSection(userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }

  async getTimerSync(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.getTimerSync(userId, req.params.id, req.params.sectionId);
    return successResponse(res, result);
  }

  async getGlobalTimerSync(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.getGlobalTimerSync(userId, req.params.id);
    return successResponse(res, result);
  }

  async autoSubmitAttempt(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.autoSubmitAttempt(userId, req.params.id);
    return successResponse(res, result);
  }

  async getAttemptSummary(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const result = await attemptService.getAttemptSummary(userId, req.params.id);
    return successResponse(res, result);
  }
}

export const attemptController = new AttemptController();
