import { Router } from 'express';
import { aiAnalysisController } from '../controllers/aiAnalysis.controller';
import { authenticate } from '../middleware/authenticate';

export const aiAnalysisRouter = Router();

aiAnalysisRouter.use(authenticate);

aiAnalysisRouter.get('/:attemptId/report', aiAnalysisController.getFinalReport);
aiAnalysisRouter.post('/:attemptId/evaluate', aiAnalysisController.triggerEvaluation);
