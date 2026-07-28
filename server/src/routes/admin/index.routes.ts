import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/requireAdmin';
import { adminExamsRouter } from './adminExams.routes';
import { adminSectionsRouter } from './adminSections.routes';
import { adminQuestionsRouter } from './adminQuestions.routes';
import { adminUsersRouter } from './adminUsers.routes';
import { adminAttemptsRouter } from './adminAttempts.routes';
import { adminPassagesRouter } from './adminPassages.routes';
import { adminTypingPromptsRouter } from './adminTyping.routes';

export const adminRouter = Router();

adminRouter.use(authenticate);
adminRouter.use(requireAdmin);

adminRouter.use('/exams', adminExamsRouter);
adminRouter.use('/sections', adminSectionsRouter);
adminRouter.use('/questions', adminQuestionsRouter);
adminRouter.use('/users', adminUsersRouter);
adminRouter.use('/attempts', adminAttemptsRouter);
adminRouter.use('/passages', adminPassagesRouter);
adminRouter.use('/typing-prompts', adminTypingPromptsRouter);
