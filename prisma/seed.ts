import { PrismaClient } from '@prisma/client';

import { sembrarAdminInicial } from './seed/admin-inicial.seed';
import { sembrarCatalogo } from './seed/catalogo.seed';
import { sembrarPlataforma } from './seed/plataforma.seed';

/** `npx prisma db seed`: catálogos, módulos base (plataforma, catálogo) y super admin inicial. Idempotente. */
const prisma = new PrismaClient();

sembrarPlataforma(prisma)
  .then(() => sembrarCatalogo(prisma))
  .then(() => sembrarAdminInicial(prisma))
  .then(() => console.log('Semilla de plataforma y catálogo aplicada.'))
  .catch((error) => {
    console.error('Error en la semilla:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
