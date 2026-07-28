import { Router } from 'express';
import { healthController } from '../controllers/health.controller';

export const healthRouter = Router();

healthRouter.get('/health', healthController.getLiveness);
healthRouter.get('/ready', healthController.getReadiness);
healthRouter.get('/version', healthController.getVersion);
healthRouter.get('/metrics', healthController.getMetrics);
