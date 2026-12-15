import { PrismaClient } from '@prisma/client';

import { sincronizarManifiesto } from '../../src/common/modulos/sincronizar-manifiesto';
import { CATALOGO_MANIFEST } from '../../src/modules/catalogo/catalogo.manifest';
import { ROL_ADMINISTRADOR } from './datos/plataforma';
import { UNIDAD_BASE_INICIAL } from './datos/catalogo';

/**
 * Semilla de Catálogo. Idempotente. Sincroniza el módulo y sus permisos desde
 * el manifiesto, deja activo el módulo (es núcleo), crea la unidad `UNI` y
 * suma los permisos al rol Administrador si ya existe (lo crea la semilla de
 * plataforma, que corre antes).
 */
export async function sembrarCatalogo(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const ahora = new Date();
    const permisoIds = await sincronizarManifiesto(
      tx,
      CATALOGO_MANIFEST,
      ahora,
    );

    await tx.moduloActivo.upsert({
      where: { moduloClave: CATALOGO_MANIFEST.clave },
      create: { moduloClave: CATALOGO_MANIFEST.clave, activoDesde: ahora },
      update: {},
    });

    await tx.unidadMedida.upsert({
      where: { codigo: UNIDAD_BASE_INICIAL.codigo },
      create: UNIDAD_BASE_INICIAL,
      update: {},
    });

    const admin = await tx.rol.findUnique({
      where: { nombre: ROL_ADMINISTRADOR.nombre },
      select: { id: true },
    });
    if (admin) {
      await tx.rolPermiso.createMany({
        data: permisoIds.map((permisoId) => ({ rolId: admin.id, permisoId })),
        skipDuplicates: true,
      });
    }
  });
}
