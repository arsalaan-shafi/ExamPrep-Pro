import { app } from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { prisma } from './lib/prisma';

const server = app.listen(config.port, () => {
  logger.info(`ExamPrep Pro Server listening on port ${config.port} [${config.env}]`);
});

const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    logger.info('HTTP server closed.');
    await prisma.$disconnect();
    logger.info('Database connection closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
