import { JwtPayload } from './domain.types';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
