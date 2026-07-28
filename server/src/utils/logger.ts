import morgan from 'morgan';

/**
 * Sensitive field names that must never appear in logs.
 * Covers passwords, tokens, secrets, and PII.
 */
const SENSITIVE_FIELDS = new Set([
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'jwt',
  'secret',
  'apiKey',
  'api_key',
  'privateKey',
  'private_key',
  'ssn',
  'creditCard',
  'credit_card',
  'cvv',
]);

/**
 * Recursively masks sensitive field values in an object for safe logging.
 * Replaces values with '[REDACTED]' — does not modify the original object.
 */
export function sanitizeForLog(obj: unknown): unknown {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeForLog(item));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (SENSITIVE_FIELDS.has(key.toLowerCase()) || SENSITIVE_FIELDS.has(key)) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeForLog(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Structured logger.
 * NEVER logs passwords, tokens, PII, or raw media.
 * Uses sanitizeForLog for all object arguments.
 */
export const logger = {
  info: (message: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] [INFO] ${message}`, ...args.map(sanitizeForLog));
    }
  },
  warn: (message: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[${new Date().toISOString()}] [WARN] ${message}`, ...args.map(sanitizeForLog));
    }
  },
  error: (message: string, ...args: unknown[]) => {
    // Errors always logged regardless of NODE_ENV (test failures must be visible)
    console.error(`[${new Date().toISOString()}] [ERROR] ${message}`, ...args.map(sanitizeForLog));
  },
  debug: (message: string, ...args: unknown[]) => {
    if (process.env.LOG_LEVEL === 'debug' && process.env.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] [DEBUG] ${message}`, ...args.map(sanitizeForLog));
    }
  },
};

/**
 * HTTP request logger using morgan.
 * Only logs method, URL, status, and response time.
 * Never logs Authorization headers or request bodies.
 */
export const requestLogger = morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  {
    skip: (_req, _res) => process.env.NODE_ENV === 'test',
  }
);
