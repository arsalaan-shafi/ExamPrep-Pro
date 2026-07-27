import { hashPassword, verifyPassword } from '../utils/hashPassword';

describe('Password Hashing Utilities', () => {
  it('should hash a password and verify it successfully', async () => {
    const raw = 'SecurePass123!';
    const hash = await hashPassword(raw);
    expect(hash).not.toBe(raw);
    expect(hash.length).toBeGreaterThan(20);

    const isValid = await verifyPassword(raw, hash);
    expect(isValid).toBe(true);

    const isInvalid = await verifyPassword('WrongPassword', hash);
    expect(isInvalid).toBe(false);
  });
});
