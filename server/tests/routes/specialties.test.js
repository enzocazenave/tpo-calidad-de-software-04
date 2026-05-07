import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';

vi.mock('../../src/prisma.js', () => ({
  prisma: {
    doctor: {
      findMany: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../src/prisma.js');
const { createApp } = await import('../../src/app.js');
const app = createApp();

beforeEach(() => {
  prisma.doctor.findMany.mockReset();
});

describe('GET /api/specialties', () => {
  it('devuelve un array vacío cuando no hay médicos', async () => {
    prisma.doctor.findMany.mockResolvedValue([]);
    const res = await request(app).get('/api/specialties');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('deduplica especialidades y las devuelve ordenadas alfabéticamente', async () => {
    prisma.doctor.findMany.mockResolvedValue([
      { specialty: 'Pediatría' },
      { specialty: 'Cardiología' },
      { specialty: 'Pediatría' },
      { specialty: 'Clínica Médica' },
      { specialty: 'Cardiología' },
    ]);
    const res = await request(app).get('/api/specialties');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(['Cardiología', 'Clínica Médica', 'Pediatría']);
  });
});

describe('GET /api/health', () => {
  it('responde { ok: true } sin auth', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
