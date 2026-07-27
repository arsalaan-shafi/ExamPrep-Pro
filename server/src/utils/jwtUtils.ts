import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types/domain.types';

export interface RefreshTokenPayload extends JwtPayload {
  tokenVersion?: number;
  type: 'refresh';
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(payload: JwtPayload, tokenVersion = 1): string {
  const refreshPayload: RefreshTokenPayload = {
    ...payload,
    tokenVersion,
    type: 'refresh',
  };
  return jwt.sign(refreshPayload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload & { type?: string };
  if (decoded.type === 'refresh') {
    throw new Error('Invalid token type: expected access token');
  }
  return { userId: decoded.userId, role: decoded.role };
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type: expected refresh token');
  }
  return decoded;
}
