import { Router } from 'express';
import { authRouter } from './auth.routes';
import { candidateRouter } from './candidate/index.routes';
import { adminRouter } from './admin/index.routes';
import { attemptsRouter } from './attempts.routes';
import { responsesRouter } from './responses.routes';
import { questionsRouter } from './questions.routes';
import { sectionsRouter } from './sections.routes';
import { mediaRouter } from './media.routes';
import { candidateReadingRouter } from './candidate/reading.routes';
import { candidateTypingRouter } from './candidate/typing.routes';
import { proctoringRouter } from './proctoring.routes';
import { aiAnalysisRouter } from './aiAnalysis.routes';
import { analyticsRouter } from './analytics.routes';
import { healthRouter } from './health.routes';
import { authRateLimiter, proctoringRateLimiter, inputSanitizer } from '../middleware/security.middleware';
import { structuredLogger } from '../middleware/logger.middleware';

export const v1Router = Router();

// Apply structured request logger & input sanitizer
v1Router.use(structuredLogger);
v1Router.use(inputSanitizer);

// Register health & diagnostic endpoints
v1Router.use('/', healthRouter);

// Apply auth rate limiter
v1Router.use('/auth', authRateLimiter, authRouter);
v1Router.use('/candidate', candidateRouter);
v1Router.use('/admin', adminRouter);
v1Router.use('/attempts', attemptsRouter);
v1Router.use('/responses', responsesRouter);
v1Router.use('/questions', questionsRouter);
v1Router.use('/sections', sectionsRouter);
v1Router.use('/media', mediaRouter);
v1Router.use('/reading', candidateReadingRouter);
v1Router.use('/typing', candidateTypingRouter);
v1Router.use('/proctoring', proctoringRateLimiter, proctoringRouter);
v1Router.use('/ai', aiAnalysisRouter);
v1Router.use('/analytics', analyticsRouter);
