import { userRepository } from '../repositories/user.repository';
import { verifyPassword } from '../utils/hashPassword';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwtUtils';
import { AuthenticationError } from '../utils/errors';
import { AuthResponse, User, LoginCredentials } from '../types/domain.types';

export class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(credentials.email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    const isValidPassword = await verifyPassword(credentials.password, user.passwordHash);
    if (!isValidPassword) {
      throw new AuthenticationError('Invalid email or password');
    }

    const payload = { userId: user.id, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return {
      tokens: {
        accessToken,
        refreshToken,
        expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      },
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshToken(token: string): Promise<AuthResponse['tokens']> {
    try {
      const payload = verifyRefreshToken(token);
      const user = await userRepository.findByIdOrThrow(payload.userId);

      const newPayload = { userId: user.id, role: user.role };
      const accessToken = signAccessToken(newPayload);
      const refreshToken = signRefreshToken(newPayload);

      return {
        accessToken,
        refreshToken,
        expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      };
    } catch {
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  }

  async getMe(userId: string): Promise<User> {
    const user = await userRepository.findByIdOrThrow(userId);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
}

export const authService = new AuthService();
