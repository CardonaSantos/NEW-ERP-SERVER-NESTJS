import { PrismaClient } from '@prisma/client';

import { sembrarPlataforma } from './seed/plataforma.seed';

/** `npx prisma db seed`: catálogos y módulo base. Idempotente. */
const prisma = new PrismaClient();

sembrarPlataforma(prisma)
  .then(() => console.log('Semilla de plataforma aplicada.'))
  .catch((error) => {
    console.error('Error en la semilla:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
