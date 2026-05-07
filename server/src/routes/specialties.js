import { Router } from 'express';
import { prisma } from '../prisma.js';

const router = Router();

router.get('/', async (_req, res) => {
  const doctors = await prisma.doctor.findMany({ select: { specialty: true } });
  const specialties = [...new Set(doctors.map((d) => d.specialty))].sort();
  res.json(specialties);
});

export default router;
