import { Request, Response } from 'express';
import { typingService } from '../services/typing.service';

function getUserId(req: Request): string {
  return (req.user as any)?.userId || (req.user as any)?.id;
}

export class TypingController {
  async startTyping(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const { attemptId } = req.params;
    const sectionId = req.query.sectionId as string | undefined;

    const data = await typingService.getPromptAndStart(userId, attemptId, sectionId);
    return res.json({ success: true, data });
  }

  async autosaveDraft(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const { attemptId } = req.params;
    const { promptId, draftText } = req.body;

    const data = await typingService.autosaveDraft(userId, attemptId, promptId, draftText || '');
    return res.json({ success: true, data });
  }

  async finishTyping(req: Request, res: Response): Promise<Response> {
    const userId = getUserId(req);
    const { attemptId } = req.params;
    const { promptId, typedText } = req.body;

    const data = await typingService.finishTyping(userId, attemptId, promptId, typedText || '');
    return res.json({ success: true, data });
  }
}

export const typingController = new TypingController();
