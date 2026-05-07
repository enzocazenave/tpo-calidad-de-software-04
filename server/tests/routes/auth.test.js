import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

vi.mock('../../src/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

const { prisma } = await import('../../src/prisma.js');
const { createApp } = await import('../../src/app.js');
const app = createApp();

beforeEach(() => {
  prisma.user.findUnique.mockReset();
  prisma.user.create.mockReset();
});

describe('POST /api/auth/register', () => {
  it('valida que name, email y password sean obligatorios', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@a.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/obligatorios/i);
  });

  it('rechaza si el email ya está registrado', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'taken@x.com' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'taken@x.com', password: '123456' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/registrado/i);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('crea un usuario con rol PATIENT, hashea la password y devuelve token', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({ id: 99, ...data }));

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Nuevo', email: 'nuevo@x.com', password: 'secreta' });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: 99,
      name: 'Nuevo',
      email: 'nuevo@x.com',
      role: 'PATIENT',
    });
    expect(typeof res.body.token).toBe('string');

    const passedData = prisma.user.create.mock.calls[0][0].data;
    expect(passedData.password).not.toBe('secreta');
    expect(await bcrypt.compare('secreta', passedData.password)).toBe(true);
    expect(passedData.role).toBe('PATIENT');

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded).toMatchObject({ id: 99, role: 'PATIENT', name: 'Nuevo' });
  });
});

describe('POST /api/auth/login', () => {
  it('valida que email y password sean obligatorios', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('rechaza con 401 cuando el email no existe', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noexiste@x.com', password: 'x' });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/inválidas/i);
  });

  it('rechaza con 401 cuando la password es incorrecta', async () => {
    const hash = await bcrypt.hash('correcta', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'u@x.com',
      password: hash,
      name: 'U',
      role: 'PATIENT',
    });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'u@x.com', password: 'incorrecta' });
    expect(res.status).toBe(401);
  });

  it('devuelve token y datos del usuario con credenciales válidas', async () => {
    const hash = await bcrypt.hash('correcta', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 7,
      email: 'u@x.com',
      password: hash,
      name: 'Usuaria',
      role: 'ADMIN',
    });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'u@x.com', password: 'correcta' });
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: 7,
      name: 'Usuaria',
      email: 'u@x.com',
      role: 'ADMIN',
    });
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded).toMatchObject({ id: 7, role: 'ADMIN' });
  });
});
