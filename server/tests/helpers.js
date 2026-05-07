import jwt from 'jsonwebtoken';
import { vi } from 'vitest';

export function signToken({ id = 1, role = 'PATIENT', name = 'Test User' } = {}) {
  return jwt.sign({ id, role, name }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

export function authHeader(payload) {
  return { Authorization: `Bearer ${signToken(payload)}` };
}

export function makePrismaMock() {
  return {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    doctor: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    appointment: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };
}
