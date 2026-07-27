import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { successResponse } from '../utils/response';

export class AuthController {
  async login(req: Request, res: Response): Promise<Response> {
    const result = await authService.login(req.body);
    return successResponse(res, result);
  }

  async refresh(req: Request, res: Response): Promise<Response> {
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;
    const tokens = await authService.refreshToken(refreshToken);
    return successResponse(res, tokens);
  }

  async getMe(req: Request, res: Response): Promise<Response> {
    const user = await authService.getMe(req.user!.userId);
    return successResponse(res, user);
  }
}

export const authController = new AuthController();
