import { Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { asyncHandler } from '../utils/asyncHandler';

function getUserId(req: Request): string {
  return (req.user as any)?.userId || (req.user as any)?.id;
}

export class AnalyticsController {
  getCandidateAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const data = await analyticsService.getCandidateAnalytics(userId);
    res.json({ success: true, data });
  });

  getAdminAnalytics = asyncHandler(async (_req: Request, res: Response) => {
    const data = await analyticsService.getAdminAnalytics();
    res.json({ success: true, data });
  });
}

export const analyticsController = new AnalyticsController();
