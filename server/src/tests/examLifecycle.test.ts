import request from 'supertest';
import { app } from '../app';
import { signAccessToken } from '../utils/jwtUtils';

describe('Exam Discovery & Attempt Lifecycle API', () => {
  const candidateToken = signAccessToken({ userId: 'candidate-user-1', role: 'CANDIDATE' });

  it('should return 401 Unauthorized for /api/v1/candidate/exams without token', async () => {
    const res = await request(app).get('/api/v1/candidate/exams');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 Bad Request for invalid UUID parameter on exam lookup', async () => {
    const res = await request(app)
      .get('/api/v1/candidate/exams/invalid-uuid')
      .set('Authorization', `Bearer ${candidateToken}`);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error?.code).toBe('VALIDATION_ERROR');
  });
});
