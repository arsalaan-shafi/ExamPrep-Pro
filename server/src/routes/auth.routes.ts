import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';
import { validateBody } from '../middleware/validateBody';
import { loginSchema } from '../validators/auth.validators';
import { asyncHandler } from '../utils/asyncHandler';
import { z } from 'zod';

export const authRouter = Router();

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

authRouter.post('/login', validateBody(loginSchema), asyncHandler(authController.login.bind(authController)));
authRouter.post('/refresh', validateBody(refreshSchema), asyncHandler(authController.refresh.bind(authController)));
authRouter.get('/me', authenticate, asyncHandler(authController.getMe.bind(authController)));
