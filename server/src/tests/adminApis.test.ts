import request from 'supertest';
import { app } from '../app';
import { signAccessToken } from '../utils/jwtUtils';
import { adminService } from '../services/admin.service';

jest.mock('../services/admin.service', () => ({
  adminService: {
    getExams: jest.fn().mockResolvedValue([]),
    getUsers: jest.fn().mockResolvedValue([]),
  },
}));

describe('Admin Management APIs & Role Enforcement', () => {
  const candidateToken = signAccessToken({ userId: 'candidate-user-1', role: 'CANDIDATE' });
  const adminToken = signAccessToken({ userId: 'admin-user-1', role: 'ADMIN' });

  it('should return 403 Forbidden when candidate accesses admin routes', async () => {
    const res = await request(app)
      .get('/api/v1/admin/exams')
      .set('Authorization', `Bearer ${candidateToken}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error?.code).toBe('AUTHORIZATION_ERROR');
  });

  it('should allow admin access to /api/v1/admin/exams', async () => {
    const res = await request(app)
      .get('/api/v1/admin/exams')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should allow admin access to /api/v1/admin/users', async () => {
    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
