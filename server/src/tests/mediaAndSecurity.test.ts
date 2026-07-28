import request from 'supertest';
import { app } from '../app';
import { signAccessToken } from '../utils/jwtUtils';

describe('Media API & Security Validation', () => {
  const candidateToken = signAccessToken({ userId: 'candidate-user-1', role: 'CANDIDATE' });

  it('should reject unauthenticated request to stream media file', async () => {
    const res = await request(app).get('/api/v1/media/video-123.webm');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 404 for authenticated request to non-existent media file', async () => {
    const res = await request(app)
      .get('/api/v1/media/non-existent-video.webm')
      .set('Authorization', `Bearer ${candidateToken}`);
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error?.code).toBe('NOT_FOUND_ERROR');
  });

  it('should return 400 when posting video response without file', async () => {
    const res = await request(app)
      .post('/api/v1/responses/video')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ attemptId: '00000000-0000-0000-0000-000000000000', questionId: '00000000-0000-0000-0000-000000000000' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error?.code).toBe('UPLOAD_ERROR');
  });
});
