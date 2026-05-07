import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { signToken } from '../helpers.js';

vi.mock('../../src/prisma.js', () => ({
  prisma: {
    appointment: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    doctor: {
      findUnique: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../src/prisma.js');
const { createApp } = await import('../../src/app.js');
const app = createApp();

const adminAuth = () => `Bearer ${signToken({ id: 1, role: 'ADMIN' })}`;
const patient1Auth = () => `Bearer ${signToken({ id: 10, role: 'PATIENT' })}`;
const patient2Auth = () => `Bearer ${signToken({ id: 20, role: 'PATIENT' })}`;

beforeEach(() => {
  Object.values(prisma.appointment).forEach((fn) => fn.mockReset());
  Object.values(prisma.doctor).forEach((fn) => fn.mockReset());
});

describe('GET /api/appointments', () => {
  it('rechaza con 401 sin token', async () => {
    const res = await request(app).get('/api/appointments');
    expect(res.status).toBe(401);
  });

  it('admin recibe TODOS los turnos (where vacío)', async () => {
    prisma.appointment.findMany.mockResolvedValue([]);
    await request(app).get('/api/appointments').set('Authorization', adminAuth());
    expect(prisma.appointment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {} }),
    );
  });

  it('paciente solo recibe sus propios turnos (filtra por userId)', async () => {
    prisma.appointment.findMany.mockResolvedValue([]);
    await request(app).get('/api/appointments').set('Authorization', patient1Auth());
    expect(prisma.appointment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 10 } }),
    );
  });
});

describe('GET /api/appointments/all', () => {
  it('rechaza con 403 si el usuario es paciente', async () => {
    const res = await request(app)
      .get('/api/appointments/all')
      .set('Authorization', patient1Auth());
    expect(res.status).toBe(403);
  });

  it('admin obtiene la lista completa', async () => {
    prisma.appointment.findMany.mockResolvedValue([{ id: 1 }]);
    const res = await request(app)
      .get('/api/appointments/all')
      .set('Authorization', adminAuth());
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: 1 }]);
  });
});

describe('POST /api/appointments', () => {
  it('rechaza con 403 si el rol es ADMIN (no puede reservar)', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', adminAuth())
      .send({ doctorId: 1, date: new Date().toISOString() });
    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/pacientes/i);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });

  it('valida que doctorId y date sean obligatorios', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', patient1Auth())
      .send({});
    expect(res.status).toBe(400);
  });

  it('rechaza con 404 si el médico no existe', async () => {
    prisma.doctor.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', patient1Auth())
      .send({ doctorId: 999, date: new Date().toISOString() });
    expect(res.status).toBe(404);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });

  it('crea el turno con status SCHEDULED y userId del paciente', async () => {
    prisma.doctor.findUnique.mockResolvedValue({ id: 3, name: 'Dra. Z', specialty: 'C' });
    prisma.appointment.create.mockImplementation(async ({ data }) => ({
      id: 100,
      ...data,
      doctor: { id: data.doctorId, name: 'Dra. Z', specialty: 'C' },
    }));

    const dateIso = new Date('2026-08-01T10:00:00.000Z').toISOString();
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', patient1Auth())
      .send({ doctorId: 3, date: dateIso });

    expect(res.status).toBe(201);
    const createCall = prisma.appointment.create.mock.calls[0][0];
    expect(createCall.data).toMatchObject({
      userId: 10,
      doctorId: 3,
      status: 'SCHEDULED',
    });
    expect(createCall.data.date).toBeInstanceOf(Date);
  });
});

describe('PATCH /api/appointments/:id/cancel', () => {
  it('rechaza con 401 sin token', async () => {
    const res = await request(app).patch('/api/appointments/1/cancel');
    expect(res.status).toBe(401);
  });

  it('responde 404 si el turno no existe', async () => {
    prisma.appointment.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .patch('/api/appointments/77/cancel')
      .set('Authorization', patient1Auth());
    expect(res.status).toBe(404);
  });

  it('rechaza con 403 si el paciente intenta cancelar un turno ajeno', async () => {
    prisma.appointment.findUnique.mockResolvedValue({ id: 50, userId: 20, status: 'SCHEDULED' });
    const res = await request(app)
      .patch('/api/appointments/50/cancel')
      .set('Authorization', patient1Auth());
    expect(res.status).toBe(403);
    expect(prisma.appointment.update).not.toHaveBeenCalled();
  });

  it('cancela el turno propio del paciente', async () => {
    prisma.appointment.findUnique.mockResolvedValue({ id: 50, userId: 10, status: 'SCHEDULED' });
    prisma.appointment.update.mockResolvedValue({ id: 50, status: 'CANCELLED' });
    const res = await request(app)
      .patch('/api/appointments/50/cancel')
      .set('Authorization', patient1Auth());
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
    expect(prisma.appointment.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 50 }, data: { status: 'CANCELLED' } }),
    );
  });

  it('admin puede cancelar turnos de otros usuarios', async () => {
    prisma.appointment.findUnique.mockResolvedValue({ id: 50, userId: 20, status: 'SCHEDULED' });
    prisma.appointment.update.mockResolvedValue({ id: 50, status: 'CANCELLED' });
    const res = await request(app)
      .patch('/api/appointments/50/cancel')
      .set('Authorization', adminAuth());
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
  });
});
