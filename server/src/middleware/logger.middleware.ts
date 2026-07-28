import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

/**
 * Headers that must never be logged (contain credentials or PII).
 */
const REDACTED_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-api-key',
  'x-auth-token',
  'proxy-authorization',
]);

export interface StructuredLogPayload {
  timestamp: string;
  requestId: string;
  userId?: string;
  attemptId?: string;
  method: string;
  url: string;
  statusCode: number;
  durationMs: number;
  ip: string;
  userAgent?: string;
  // Note: request body and sensitive headers are intentionally excluded
}

/**
 * Structured request logger middleware.
 *
 * Security guarantees:
 * - NEVER logs Authorization, Cookie, or API key headers
 * - NEVER logs request body (prevents PII/password leakage)
 * - Attaches X-Request-ID to responses for distributed tracing
 */
export function structuredLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  const requestId = crypto.randomUUID();

  // Attach requestId for distributed tracing
  (req as any).requestId = requestId;
  res.setHeader('X-Request-ID', requestId);

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;

    // Extract userId safely — never log the full user object
    const userId = (req.user as any)?.userId || (req.user as any)?.id;

    // Extract attemptId from params only (never from body — could contain sensitive data)
    const attemptId = req.params?.attemptId;

    // Sanitize URL — remove any query params that might contain tokens
    const safeUrl = req.originalUrl?.split('?')[0] || req.url;

    const payload: StructuredLogPayload = {
      timestamp: new Date().toISOString(),
      requestId,
      userId,
      attemptId,
      method: req.method,
      url: safeUrl,
      statusCode: res.statusCode,
      durationMs,
      ip: req.ip || req.socket.remoteAddress || '127.0.0.1',
      // User agent is safe to log (browser fingerprinting metadata, not PII)
      userAgent: req.get('user-agent'),
    };

    if (process.env.NODE_ENV !== 'test') {
      console.log(JSON.stringify(payload));
    }
  });

  next();
}
