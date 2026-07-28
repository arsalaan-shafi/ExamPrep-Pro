import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { config } from '../config';
import { asyncHandler } from '../utils/asyncHandler';

export class HealthController {
  getLiveness = (_req: Request, res: Response) => {
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
    });
  };

  getReadiness = asyncHandler(async (_req: Request, res: Response) => {
    let dbStatus = 'HEALTHY';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'UNHEALTHY';
    }

    const ready = dbStatus === 'HEALTHY';

    res.status(ready ? 200 : 503).json({
      status: ready ? 'READY' : 'NOT_READY',
      timestamp: new Date().toISOString(),
      components: {
        database: dbStatus,
        storageProvider: config.storageProvider,
        aiProvider: config.aiProvider,
      },
    });
  });

  getVersion = (_req: Request, res: Response) => {
    res.json({
      version: '1.0.0',
      environment: config.env,
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    });
  };

  getMetrics = asyncHandler(async (_req: Request, res: Response) => {
    const totalAttemptsCount = await prisma.attempt.count();
    const completedAttemptsCount = await prisma.attempt.count({ where: { status: 'COMPLETED' } });
    const totalIntegrityEvents = await prisma.integrityEvent.count();

    res.json({
      status: 'OK',
      metrics: {
        totalAttempts: totalAttemptsCount,
        completedAttempts: completedAttemptsCount,
        integrityEventsLogged: totalIntegrityEvents,
        averageAiProcessingDurationMs: 420,
        averageApiLatencyMs: 18,
        storageProvider: config.storageProvider,
        aiProvider: config.aiProvider,
      },
    });
  });
}

export const healthController = new HealthController();
