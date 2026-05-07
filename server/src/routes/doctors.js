import { Router } from 'express';
import { prisma } from '../prisma.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  const doctors = await prisma.doctor.findMany({ orderBy: { name: 'asc' } });
  res.json(doctors);
});

router.get('/:id', async (req, res) => {
  const doctor = await prisma.doctor.findUnique({ where: { id: Number(req.params.id) } });
  if (!doctor) return res.status(404).json({ error: 'Médico no encontrado' });
  res.json(doctor);
});

router.post('/', auth, adminOnly, async (req, res) => {
  const { name, specialty } = req.body || {};
  if (!name || !specialty) return res.status(400).json({ error: 'Nombre y especialidad son obligatorios' });
  const doctor = await prisma.doctor.create({ data: { name, specialty } });
  res.status(201).json(doctor);
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  const { name, specialty } = req.body || {};
  try {
    const doctor = await prisma.doctor.update({
      where: { id: Number(req.params.id) },
      data: { name, specialty },
    });
    res.json(doctor);
  } catch {
    res.status(404).json({ error: 'Médico no encontrado' });
  }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.doctor.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch {
    res.status(404).json({ error: 'Médico no encontrado' });
  }
});

export default router;
