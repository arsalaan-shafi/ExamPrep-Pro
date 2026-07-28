import { Request, Response } from 'express';
import { finalReportAiService } from '../services/ai/finalReportAi.service';
import { asyncHandler } from '../utils/asyncHandler';

export class AiAnalysisController {
  getFinalReport = asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const data = await finalReportAiService.generateOrGetReport(attemptId);
    res.json({ success: true, data });
  });

  triggerEvaluation = asyncHandler(async (req: Request, res: Response) => {
    const { attemptId } = req.params;
    const data = await finalReportAiService.generateOrGetReport(attemptId);
    res.json({ success: true, data });
  });
}

export const aiAnalysisController = new AiAnalysisController();
