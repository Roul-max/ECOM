import { describe, it, expect } from '@jest/globals';
import { loginSchema, registerSchema, reviewSchema } from '../../validators/schemas';

describe('loginSchema', () => {
  it('passes with valid email and password', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: 'secret' });
    expect(result.success).toBe(true);
  });

  it('fails with invalid email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret' });
    expect(result.success).toBe(false);
  });

  it('fails with missing password', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com' });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('passes with valid data', () => {
    const result = registerSchema.safeParse({ name: 'John', email: 'john@example.com', password: 'pass123' });
    expect(result.success).toBe(true);
  });

  it('fails when name is too short', () => {
    const result = registerSchema.safeParse({ name: 'J', email: 'john@example.com', password: 'pass123' });
    expect(result.success).toBe(false);
  });

  it('fails when password is under 6 characters', () => {
    const result = registerSchema.safeParse({ name: 'John', email: 'john@example.com', password: '123' });
    expect(result.success).toBe(false);
  });
});

describe('reviewSchema', () => {
  it('passes with valid rating and comment', () => {
    const result = reviewSchema.safeParse({ rating: 4, comment: 'Great product overall!' });
    expect(result.success).toBe(true);
  });

  it('fails when rating exceeds 5', () => {
    const result = reviewSchema.safeParse({ rating: 6, comment: 'Great product overall!' });
    expect(result.success).toBe(false);
  });

  it('fails when comment is under 10 characters', () => {
    const result = reviewSchema.safeParse({ rating: 4, comment: 'Short' });
    expect(result.success).toBe(false);
  });
});
