import { describe, it, expect, beforeEach } from '@jest/globals';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.NODE_ENV = 'test';

import generateToken from '../../utils/generateToken';

const mockCookie = jest.fn();
const mockRes = { cookie: mockCookie } as any;

describe('generateToken', () => {
  beforeEach(() => { mockCookie.mockClear(); });

  it('returns accessToken and refreshToken strings', () => {
    const { accessToken, refreshToken } = generateToken(mockRes, 'user123');
    expect(typeof accessToken).toBe('string');
    expect(typeof refreshToken).toBe('string');
  });

  it('accessToken contains correct userId payload', () => {
    const { accessToken } = generateToken(mockRes, 'user123');
    const decoded = jwt.verify(accessToken, 'test_secret') as { userId: string };
    expect(decoded.userId).toBe('user123');
  });

  it('sets jwt and refresh_token cookies', () => {
    generateToken(mockRes, 'user123');
    expect(mockCookie).toHaveBeenCalledTimes(2);
    expect(mockCookie.mock.calls[0][0]).toBe('jwt');
    expect(mockCookie.mock.calls[1][0]).toBe('refresh_token');
  });
});
