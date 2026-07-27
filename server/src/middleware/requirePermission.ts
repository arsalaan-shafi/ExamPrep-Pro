import { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../utils/errors';

export function requirePermission(_permission: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required for permission check'));
    }
    // Stub permission check
    next();
  };
}
