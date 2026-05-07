import { Router } from 'express';
import { prisma } from '../prisma.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = Router();

// Lista turnos: admin ve todos, paciente ve los propios
router.get('/', auth, async (req, res) => {
  const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.id };
  const appointments = await prisma.appointment.findMany({
    where,
    include: { doctor: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: { date: 'asc' },
  });
  res.json(appointments);
});

// Admin: ver todos
router.get('/all', auth, adminOnly, async (_req, res) => {
  const appointments = await prisma.appointment.findMany({
    include: { doctor: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: { date: 'asc' },
  });
  res.json(appointments);
});

// Reservar turno (solo pacientes)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'PATIENT') {
    return res.status(403).json({ error: 'Solo los pacientes pueden reservar turnos' });
  }
  const { doctorId, date } = req.body || {};
  if (!doctorId || !date) return res.status(400).json({ error: 'Médico y fecha son obligatorios' });

  const doctor = await prisma.doctor.findUnique({ where: { id: Number(doctorId) } });
  if (!doctor) return res.status(404).json({ error: 'Médico no encontrado' });

  const appointment = await prisma.appointment.create({
    data: {
      userId: req.user.id,
      doctorId: Number(doctorId),
      date: new Date(date),
      status: 'SCHEDULED',
    },
    include: { doctor: true },
  });
  res.status(201).json(appointment);
});

// Cancelar turno
router.patch('/:id/cancel', auth, async (req, res) => {
  const id = Number(req.params.id);
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) return res.status(404).json({ error: 'Turno no encontrado' });

  if (req.user.role !== 'ADMIN' && appointment.userId !== req.user.id) {
    return res.status(403).json({ error: 'No autorizado' });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: 'CANCELLED' },
    include: { doctor: true },
  });
  res.json(updated);
});

export default router;
