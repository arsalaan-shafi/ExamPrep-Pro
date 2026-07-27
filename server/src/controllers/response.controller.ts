import { Request, Response } from 'express';
import { responseService } from '../services/response.service';
import { successResponse } from '../utils/response';
import { UploadError } from '../utils/errors';

export class ResponseController {
  async saveSJT(req: Request, res: Response): Promise<Response> {
    const result = await responseService.saveSJT(req.user!.userId, req.body);
    return successResponse(res, result);
  }

  async saveNumerical(req: Request, res: Response): Promise<Response> {
    const result = await responseService.saveNumerical(req.user!.userId, req.body);
    return successResponse(res, result);
  }

  async saveVideo(req: Request, res: Response): Promise<Response> {
    if (!req.file) {
      throw new UploadError('No video file uploaded');
    }
    const { attemptId, questionId } = req.body;
    if (!attemptId || !questionId) {
      throw new UploadError('attemptId and questionId are required fields');
    }
    const result = await responseService.saveVideoResponse(req.user!.userId, attemptId, questionId, req.file);
    return successResponse(res, result, 201);
  }

  async saveSpoken(req: Request, res: Response): Promise<Response> {
    if (!req.file) {
      throw new UploadError('No audio file uploaded');
    }
    const { attemptId, questionId } = req.body;
    if (!attemptId || !questionId) {
      throw new UploadError('attemptId and questionId are required fields');
    }
    const result = await responseService.saveSpokenResponse(req.user!.userId, attemptId, questionId, req.file);
    return successResponse(res, result, 201);
  }
}

export const responseController = new ResponseController();
