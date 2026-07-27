import { apiClient } from './apiClient';

export interface LoginParams {
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'CANDIDATE' | 'ADMIN';
}

export interface AuthResponse {
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
  };
  user: UserProfile;
}

export const authApi = {
  login: (credentials: LoginParams): Promise<{ success: boolean; data: AuthResponse }> =>
    apiClient.post('/auth/login', credentials),

  refreshToken: (refreshToken: string): Promise<{ success: boolean; data: AuthResponse['tokens'] }> =>
    apiClient.post('/auth/refresh', { refreshToken }),

  getMe: (): Promise<{ success: boolean; data: UserProfile }> =>
    apiClient.get('/auth/me'),
};
