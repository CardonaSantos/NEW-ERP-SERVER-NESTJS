import { PrismaClient } from '@prisma/client';

import {
  AFILIACIONES_IVA,
  CERTIFICADORES_FEL,
  REGIMENES_ISR,
} from './datos/catalogos-fiscales';
import { DEPARTAMENTOS } from './datos/geografia';
import { sincronizarManifiesto } from '../../src/common/modulos/sincronizar-manifiesto';
import { PLATAFORMA_MANIFEST } from '../../src/modules/plataforma/plataforma.manifest';
import { ROL_ADMINISTRADOR } from './datos/plataforma';

/**
 * Semilla de una instalación nueva. Idempotente: se puede correr de nuevo
 * sin duplicar nada ni pisar lo que el cliente editó (nombres de catálogos,
 * permisos del rol Administrador que se hayan agregado).
 *
 * Módulo y permisos salen del manifiesto de plataforma. La empresa, la
 * sucursal inicial y el super admin los crea `sembrarAdminInicial`.
 */
export async function sembrarPlataforma(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const a of AFILIACIONES_IVA) {
      await tx.afiliacionIva.upsert({
        where: { codigo: a.codigo },
        create: a,
        update: {},
      });
    }
    for (const r of REGIMENES_ISR) {
      await tx.regimenIsr.upsert({
        where: { codigo: r.codigo },
        create: r,
        update: {},
      });
    }
    for (const c of CERTIFICADORES_FEL) {
      await tx.certificadorFel.upsert({
        where: { codigo: c.codigo },
        create: c,
        update: {},
      });
    }

    for (const d of DEPARTAMENTOS) {
      const departamento = await tx.departamento.upsert({
        where: { codigo: d.codigo },
        create: { codigo: d.codigo, nombre: d.nombre },
        update: {},
      });
      await tx.municipio.createMany({
        data: d.municipios.map((nombre) => ({
          nombre,
          departamentoId: departamento.id,
        })),
        skipDuplicates: true,
      });
    }

    const ahora = new Date();
    const permisoIds = await sincronizarManifiesto(
      tx,
      PLATAFORMA_MANIFEST,
      ahora,
    );

    // El módulo base queda activo desde la instalación.
    await tx.moduloActivo.upsert({
      where: { moduloClave: PLATAFORMA_MANIFEST.clave },
      create: { moduloClave: PLATAFORMA_MANIFEST.clave, activoDesde: ahora },
      update: {},
    });

    const admin = await tx.rol.upsert({
      where: { nombre: ROL_ADMINISTRADOR.nombre },
      create: ROL_ADMINISTRADOR,
      update: { esSistema: true },
    });
    await tx.rolPermiso.createMany({
      data: permisoIds.map((permisoId) => ({ rolId: admin.id, permisoId })),
      skipDuplicates: true,
    });
  });
}
