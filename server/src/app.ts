import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { requestLogger } from './utils/logger';
import { v1Router } from './routes';
import { notFoundHandler } from './middleware/notFoundHandler';
import { errorHandler } from './middleware/errorHandler';

export const createApp = (): Application => {
  const app = express();

  // 1. Helmet — Full CSP configured for WebRTC, Blob URLs, and Media Streams
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"], // Required for inline styles in React apps
          imgSrc: ["'self'", 'data:', 'blob:'],     // blob: required for canvas snapshots
          mediaSrc: ["'self'", 'blob:'],            // blob: required for webcam/microphone streams
          connectSrc: ["'self'"],                   // API calls stay same-origin
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],               // Prevent clickjacking
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      // crossOriginEmbedderPolicy false — required for WebRTC getUserMedia to work correctly
      crossOriginEmbedderPolicy: false,
      // Allow cross-origin resource policy for media streams
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // 2. CORS
  app.use(
    cors({
      origin: config.security.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    })
  );

  // 3. Compression, parsing, cookies
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));         // Limit JSON body size
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(requestLogger);

  // 4. Global API rate limiter (applied to all /api routes)
  const globalLimiter = rateLimit({
    windowMs: config.security.rateLimitWindowMs,
    max: config.security.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (_req) => process.env.NODE_ENV === 'test',
    message: {
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please try again later.',
      },
    },
  });
  app.use('/api', globalLimiter);

  // 5. Simple liveness probe (no DB dependency — for Kubernetes liveness probe)
  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      environment: config.env,
      timestamp: new Date().toISOString(),
    });
  });

  // 6. API Routes
  app.use('/api/v1', v1Router);

  // 7. 404 & Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export const app = createApp();
