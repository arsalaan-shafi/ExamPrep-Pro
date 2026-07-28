import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/authenticate';

export const analyticsRouter = Router();

analyticsRouter.use(authenticate);

analyticsRouter.get('/candidate', analyticsController.getCandidateAnalytics);
analyticsRouter.get('/admin', analyticsController.getAdminAnalytics);
