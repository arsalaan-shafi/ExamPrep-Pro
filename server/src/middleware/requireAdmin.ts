import { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../utils/errors';

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new AuthorizationError('Admin access required'));
  }
  next();
}

export function requireRole(allowedRole: 'CANDIDATE' | 'ADMIN') {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== allowedRole) {
      return next(new AuthorizationError(`Access restricted to ${allowedRole} role`));
    }
    next();
  };
}
