import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwtUtils';
import { JwtPayload } from '../types/domain.types';

describe('JWT Utilities', () => {
  const payload: JwtPayload = { userId: 'user-123', role: 'CANDIDATE' };

  it('should sign and verify access token', () => {
    const token = signAccessToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('CANDIDATE');
  });

  it('should sign and verify refresh token', () => {
    const refreshToken = signRefreshToken(payload);
    expect(typeof refreshToken).toBe('string');

    const decoded = verifyRefreshToken(refreshToken);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.type).toBe('refresh');
  });

  it('should reject refresh token when passed to verifyAccessToken', () => {
    const refreshToken = signRefreshToken(payload);
    expect(() => verifyAccessToken(refreshToken)).toThrow();
  });
});
