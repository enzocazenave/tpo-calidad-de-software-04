import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { auth, adminOnly } from '../../src/middleware/auth.js';
import { signToken } from '../helpers.js';

function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('middleware/auth', () => {
  describe('auth()', () => {
    let next;
    beforeEach(() => {
      next = vi.fn();
    });

    it('rechaza con 401 cuando no hay header Authorization', () => {
      const req = { headers: {} };
      const res = mockRes();
      auth(req, res, next);
      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({ error: 'Token faltante' });
      expect(next).not.toHaveBeenCalled();
    });

    it('rechaza con 401 cuando el header no empieza con Bearer', () => {
      const req = { headers: { authorization: 'Basic abc' } };
      const res = mockRes();
      auth(req, res, next);
      expect(res.statusCode).toBe(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('rechaza con 401 cuando el token es inválido', () => {
      const req = { headers: { authorization: 'Bearer not-a-valid-token' } };
      const res = mockRes();
      auth(req, res, next);
      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({ error: 'Token inválido' });
      expect(next).not.toHaveBeenCalled();
    });

    it('rechaza con 401 cuando el token está firmado con otra secret', () => {
      const otherToken = jwt.sign({ id: 1, role: 'PATIENT' }, 'wrong-secret');
      const req = { headers: { authorization: `Bearer ${otherToken}` } };
      const res = mockRes();
      auth(req, res, next);
      expect(res.statusCode).toBe(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('inyecta req.user y llama a next con un token válido', () => {
      const token = signToken({ id: 42, role: 'ADMIN', name: 'Root' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = mockRes();
      auth(req, res, next);
      expect(next).toHaveBeenCalledOnce();
      expect(req.user).toMatchObject({ id: 42, role: 'ADMIN', name: 'Root' });
    });
  });

  describe('adminOnly()', () => {
    it('permite paso cuando el rol es ADMIN', () => {
      const req = { user: { role: 'ADMIN' } };
      const res = mockRes();
      const next = vi.fn();
      adminOnly(req, res, next);
      expect(next).toHaveBeenCalledOnce();
    });

    it('rechaza con 403 cuando el rol es PATIENT', () => {
      const req = { user: { role: 'PATIENT' } };
      const res = mockRes();
      const next = vi.fn();
      adminOnly(req, res, next);
      expect(res.statusCode).toBe(403);
      expect(res.body).toEqual({ error: 'Solo administradores' });
      expect(next).not.toHaveBeenCalled();
    });

    it('rechaza con 403 cuando no hay user', () => {
      const req = {};
      const res = mockRes();
      const next = vi.fn();
      adminOnly(req, res, next);
      expect(res.statusCode).toBe(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});
