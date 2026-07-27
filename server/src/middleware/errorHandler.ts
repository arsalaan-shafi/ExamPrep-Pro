import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { errorResponse } from '../utils/response';
import { logger } from '../utils/logger';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error('Non-operational AppError:', err);
    }
    return errorResponse(res, err.message, err.statusCode, err.code, err.details);
  }

  logger.error('Unhandled Server Error:', err);
  return errorResponse(res, 'Internal Server Error', 500, 'INTERNAL_SERVER_ERROR');
}
