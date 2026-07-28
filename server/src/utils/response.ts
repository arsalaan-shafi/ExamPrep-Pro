import { Response } from 'express';

export interface StandardApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    [key: string]: unknown;
  };
}

export function successResponse<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: StandardApiResponse['meta']
): Response {
  const body: StandardApiResponse<T> = {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(body);
}

/**
 * Standardized error response format.
 * ALL error responses follow: { success: false, error: { code, message, details? } }
 * This replaces the previous flat { success, error, code, details } shape.
 */
export function errorResponse(
  res: Response,
  message: string,
  statusCode = 500,
  code = 'INTERNAL_SERVER_ERROR',
  details?: unknown
): Response {
  const body: StandardApiResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
  return res.status(statusCode).json(body);
}
