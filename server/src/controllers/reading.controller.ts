import { Request, Response } from 'express';
import { readingService } from '../services/reading.service';

function getUserId(req: Request): string {
  return (req.user as any)?.userId || (req.user as any)?.id;
}

export class ReadingController {
  async getRandomPassage(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const attemptId = req.params.attemptId || (req.query.attemptId as string);
    const sectionId = req.query.sectionId as string | undefined;

    const data = await readingService.getRandomPassage(userId, attemptId, sectionId);
    return res.json({ success: true, data });
  }

  async saveAnswer(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const { attemptId } = req.params;
    const { passageId, questionId, selectedOptionId } = req.body;

    const data = await readingService.saveAnswer(userId, attemptId, passageId, questionId, selectedOptionId);
    return res.json({ success: true, data });
  }

  async submitPassage(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const { attemptId } = req.params;
    const { passageId, completionTimeSeconds } = req.body;

    const data = await readingService.submitPassage(userId, attemptId, passageId, completionTimeSeconds || 0);
    return res.json({ success: true, data });
  }
}

export const readingController = new ReadingController();
