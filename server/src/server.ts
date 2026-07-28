import { app } from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { prisma } from './lib/prisma';
import { createAiReportWorker, shutdownAiReportWorker } from './services/jobs/workers/aiReport.worker';
import { closeRedisConnection } from './lib/redis';

// Start BullMQ worker — connects to Redis and begins processing queued AI jobs
const aiWorker = createAiReportWorker();

const server = app.listen(config.port, () => {
  logger.info(`ExamPrep Pro Server listening on port ${config.port} [${config.env}]`);
});

const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Initiating graceful shutdown...`);

  // 1. Stop accepting new HTTP requests
  server.close(async () => {
    logger.info('HTTP server closed.');

    // 2. Drain and stop BullMQ worker (waits for active jobs to complete)
    await shutdownAiReportWorker();

    // 3. Close Redis connection
    await closeRedisConnection();

    // 4. Disconnect from database
    await prisma.$disconnect();
    logger.info('Database connection closed.');

    logger.info('Graceful shutdown complete.');
    process.exit(0);
  });

  // Force shutdown after 30 seconds if graceful shutdown takes too long
  setTimeout(() => {
    logger.error('Graceful shutdown timeout exceeded. Forcing exit.');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception — forcing shutdown:', err.message);
  process.exit(1);
});
