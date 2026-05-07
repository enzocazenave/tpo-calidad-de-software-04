import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { signToken } from '../helpers.js';

vi.mock('../../src/prisma.js', () => ({
  prisma: {
    doctor: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../src/prisma.js');
const { createApp } = await import('../../src/app.js');
const app = createApp();

const adminAuth = () => `Bearer ${signToken({ id: 1, role: 'ADMIN' })}`;
const patientAuth = () => `Bearer ${signToken({ id: 2, role: 'PATIENT' })}`;

beforeEach(() => {
  Object.values(prisma.doctor).forEach((fn) => fn.mockReset());
});

describe('GET /api/doctors', () => {
  it('lista todos los médicos sin requerir auth', async () => {
    prisma.doctor.findMany.mockResolvedValue([
      { id: 1, name: 'Dra. A', specialty: 'Pediatría' },
      { id: 2, name: 'Dr. B', specialty: 'Cardiología' },
    ]);

    const res = await request(app).get('/api/doctors');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(prisma.doctor.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
  });
});

describe('GET /api/doctors/:id', () => {
  it('devuelve el médico solicitado', async () => {
    prisma.doctor.findUnique.mockResolvedValue({ id: 5, name: 'Dr. X', specialty: 'X' });
    const res = await request(app).get('/api/doctors/5');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(5);
    expect(prisma.doctor.findUnique).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('responde 404 si no existe', async () => {
    prisma.doctor.findUnique.mockResolvedValue(null);
    const res = await request(app).get('/api/doctors/999');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/doctors', () => {
  it('rechaza con 401 sin token', async () => {
    const res = await request(app).post('/api/doctors').send({ name: 'X', specialty: 'Y' });
    expect(res.status).toBe(401);
    expect(prisma.doctor.create).not.toHaveBeenCalled();
  });

  it('rechaza con 403 si no es admin', async () => {
    const res = await request(app)
      .post('/api/doctors')
      .set('Authorization', patientAuth())
      .send({ name: 'X', specialty: 'Y' });
    expect(res.status).toBe(403);
    expect(prisma.doctor.create).not.toHaveBeenCalled();
  });

  it('valida que name y specialty sean obligatorios', async () => {
    const res = await request(app)
      .post('/api/doctors')
      .set('Authorization', adminAuth())
      .send({ name: 'X' });
    expect(res.status).toBe(400);
  });

  it('crea un médico cuando es admin con datos completos', async () => {
    prisma.doctor.create.mockResolvedValue({ id: 10, name: 'Nuevo', specialty: 'Clínica' });
    const res = await request(app)
      .post('/api/doctors')
      .set('Authorization', adminAuth())
      .send({ name: 'Nuevo', specialty: 'Clínica' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 10, name: 'Nuevo', specialty: 'Clínica' });
    expect(prisma.doctor.create).toHaveBeenCalledWith({
      data: { name: 'Nuevo', specialty: 'Clínica' },
    });
  });
});

describe('PUT /api/doctors/:id', () => {
  it('actualiza un médico existente como admin', async () => {
    prisma.doctor.update.mockResolvedValue({ id: 1, name: 'Actualizado', specialty: 'X' });
    const res = await request(app)
      .put('/api/doctors/1')
      .set('Authorization', adminAuth())
      .send({ name: 'Actualizado', specialty: 'X' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Actualizado');
  });

  it('devuelve 404 si Prisma falla por id inexistente', async () => {
    prisma.doctor.update.mockRejectedValue(new Error('Not found'));
    const res = await request(app)
      .put('/api/doctors/999')
      .set('Authorization', adminAuth())
      .send({ name: 'X', specialty: 'Y' });
    expect(res.status).toBe(404);
  });

  it('rechaza con 403 sin rol admin', async () => {
    const res = await request(app)
      .put('/api/doctors/1')
      .set('Authorization', patientAuth())
      .send({ name: 'X', specialty: 'Y' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/doctors/:id', () => {
  it('elimina un médico siendo admin', async () => {
    prisma.doctor.delete.mockResolvedValue({ id: 1 });
    const res = await request(app)
      .delete('/api/doctors/1')
      .set('Authorization', adminAuth());
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('devuelve 404 si no existe', async () => {
    prisma.doctor.delete.mockRejectedValue(new Error('Not found'));
    const res = await request(app)
      .delete('/api/doctors/999')
      .set('Authorization', adminAuth());
    expect(res.status).toBe(404);
  });

  it('rechaza con 403 si no es admin', async () => {
    const res = await request(app)
      .delete('/api/doctors/1')
      .set('Authorization', patientAuth());
    expect(res.status).toBe(403);
  });
});
