import { PrismaClient } from '@prisma/client';

import { sembrarAdminInicial } from './seed/admin-inicial.seed';
import { sembrarPlataforma } from './seed/plataforma.seed';

/** `npx prisma db seed`: catálogos, módulo base y super admin inicial. Idempotente. */
const prisma = new PrismaClient();

sembrarPlataforma(prisma)
  .then(() => sembrarAdminInicial(prisma))
  .then(() => console.log('Semilla de plataforma aplicada.'))
  .catch((error) => {
    console.error('Error en la semilla:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
