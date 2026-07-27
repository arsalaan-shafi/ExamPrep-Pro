import { adminApiClient } from './adminApiClient';

export interface AdminLoginParams {
  email: string;
  password: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'CANDIDATE';
}

export const adminAuthApi = {
  login: (credentials: AdminLoginParams): Promise<{ success: boolean; data: { tokens: { accessToken: string; refreshToken: string }; user: AdminProfile } }> =>
    adminApiClient.post('/auth/login', credentials),

  getMe: (): Promise<{ success: boolean; data: AdminProfile }> =>
    adminApiClient.get('/auth/me'),
};
