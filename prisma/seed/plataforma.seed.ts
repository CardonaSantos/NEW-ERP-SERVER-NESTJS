import { PrismaClient } from '@prisma/client';

import {
  AFILIACIONES_IVA,
  CERTIFICADORES_FEL,
  REGIMENES_ISR,
} from './datos/catalogos-fiscales';
import { DEPARTAMENTOS } from './datos/geografia';
import {
  MODULO_PLATAFORMA,
  PERMISOS_PLATAFORMA,
  ROL_ADMINISTRADOR,
} from './datos/plataforma';

/**
 * Semilla de una instalación nueva. Idempotente: se puede correr de nuevo
 * sin duplicar nada ni pisar lo que el cliente editó (nombres de catálogos,
 * permisos del rol Administrador que se hayan agregado).
 *
 * No crea la Empresa ni usuarios: eso lo hace la consola del super admin.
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

    await tx.modulo.upsert({
      where: { clave: MODULO_PLATAFORMA.clave },
      create: MODULO_PLATAFORMA,
      update: {
        nombre: MODULO_PLATAFORMA.nombre,
        descripcion: MODULO_PLATAFORMA.descripcion,
        esBase: true,
      },
    });
    await tx.moduloActivo.upsert({
      where: { moduloClave: MODULO_PLATAFORMA.clave },
      create: { moduloClave: MODULO_PLATAFORMA.clave, activoDesde: new Date() },
      update: {},
    });

    const permisoIds: number[] = [];
    for (const p of PERMISOS_PLATAFORMA) {
      const clave = `${p.recurso}.${p.accion}`;
      const datos = {
        moduloClave: MODULO_PLATAFORMA.clave,
        recurso: p.recurso,
        accion: p.accion,
        descripcion: p.descripcion,
        porSucursal: p.porSucursal,
        requiereAutorizacion: p.requiereAutorizacion ?? false,
        retiradoEn: null,
      };
      const permiso = await tx.permiso.upsert({
        where: { clave },
        create: { clave, ...datos },
        update: datos,
      });
      permisoIds.push(permiso.id);
    }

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
