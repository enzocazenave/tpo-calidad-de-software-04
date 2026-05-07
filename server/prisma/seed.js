import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@docturnos.com',
      password: passwordHash,
      role: 'ADMIN',
    },
  });

  const patient1 = await prisma.user.create({
    data: {
      name: 'Juan Perez',
      email: 'user@docturnos.com',
      password: passwordHash,
      role: 'PATIENT',
    },
  });

  const patient2 = await prisma.user.create({
    data: {
      name: 'Ana Gomez',
      email: 'ana@docturnos.com',
      password: passwordHash,
      role: 'PATIENT',
    },
  });

  const doctors = await Promise.all([
    prisma.doctor.create({ data: { name: 'Dra. Martinez', specialty: 'Clínica Médica' } }),
    prisma.doctor.create({ data: { name: 'Dr. Lopez', specialty: 'Cardiología' } }),
    prisma.doctor.create({ data: { name: 'Dra. Fernandez', specialty: 'Pediatría' } }),
  ]);

  const now = new Date();
  const inDays = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  await prisma.appointment.createMany({
    data: [
      { userId: patient1.id, doctorId: doctors[0].id, date: inDays(2), status: 'SCHEDULED' },
      { userId: patient1.id, doctorId: doctors[1].id, date: inDays(5), status: 'SCHEDULED' },
      { userId: patient2.id, doctorId: doctors[2].id, date: inDays(3), status: 'SCHEDULED' },
    ],
  });

  console.log('✔ Seed completado');
  console.log('Admin:    admin@docturnos.com / 123456');
  console.log('Paciente: user@docturnos.com / 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
