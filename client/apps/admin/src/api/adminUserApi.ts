import { adminApiClient } from './adminApiClient';

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'CANDIDATE';
  createdAt: string;
}

export const adminUserApi = {
  getUsers: (): Promise<{ success: boolean; data: AdminUserItem[] }> =>
    adminApiClient.get('/admin/users'),

  createUser: (data: { email: string; name: string; password: string; role?: 'ADMIN' | 'CANDIDATE' }): Promise<{ success: boolean; data: AdminUserItem }> =>
    adminApiClient.post('/admin/users', data),

  deleteUser: (userId: string): Promise<{ success: boolean; data: AdminUserItem }> =>
    adminApiClient.delete(`/admin/users/${userId}`),
};
