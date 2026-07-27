import { Router } from 'express';
import { authRouter } from './auth.routes';
import { candidateRouter } from './candidate/index.routes';
import { adminRouter } from './admin/index.routes';
import { attemptsRouter } from './attempts.routes';
import { responsesRouter } from './responses.routes';
import { questionsRouter } from './questions.routes';
import { sectionsRouter } from './sections.routes';
import { mediaRouter } from './media.routes';

export const v1Router = Router();

v1Router.use('/auth', authRouter);
v1Router.use('/candidate', candidateRouter);
v1Router.use('/admin', adminRouter);
v1Router.use('/attempts', attemptsRouter);
v1Router.use('/responses', responsesRouter);
v1Router.use('/questions', questionsRouter);
v1Router.use('/sections', sectionsRouter);
v1Router.use('/media', mediaRouter);
