import { Prisma } from '@prisma/client';

import { ManifiestoModulo, partirClavePermiso } from './manifiesto';

/**
 * Sincroniza un manifiesto con las tablas `Modulo` y `Permiso` (estándar
 * §7.1): crea lo nuevo, actualiza descripciones y marca `retiradoEn` en lo
 * que el manifiesto ya no declara. Nunca borra. Idempotente.
 *
 * Se corre dentro de una transacción (la semilla); el arranque la usará
 * cuando exista el segundo contexto.
 *
 * @returns los ids de los permisos vigentes del manifiesto.
 */
export async function sincronizarManifiesto(
  tx: Prisma.TransactionClient,
  manifiesto: ManifiestoModulo,
  ahora: Date,
): Promise<number[]> {
  const modulo = {
    nombre: manifiesto.nombre,
    descripcion: manifiesto.descripcion,
    esBase: manifiesto.esBase,
    orden: manifiesto.orden,
  };

  await tx.modulo.upsert({
    where: { clave: manifiesto.clave },
    create: { clave: manifiesto.clave, ...modulo },
    update: modulo,
  });

  const ids: number[] = [];

  for (const p of manifiesto.permisos) {
    const { modulo: prefijo, recurso, accion } = partirClavePermiso(p.clave);

    if (prefijo !== manifiesto.clave) {
      throw new Error(
        `El permiso ${p.clave} no pertenece al módulo ${manifiesto.clave}.`,
      );
    }

    const datos = {
      moduloClave: manifiesto.clave,
      recurso,
      accion,
      descripcion: p.descripcion,
      porSucursal: p.porSucursal,
      requiereAutorizacion: p.requiereAutorizacion ?? false,
      retiradoEn: null,
    };

    const permiso = await tx.permiso.upsert({
      where: { clave: p.clave },
      create: { clave: p.clave, ...datos },
      update: datos,
      select: { id: true },
    });

    ids.push(permiso.id);
  }

  await tx.permiso.updateMany({
    where: {
      moduloClave: manifiesto.clave,
      clave: { notIn: manifiesto.permisos.map((p) => p.clave) },
      retiradoEn: null,
    },
    data: { retiradoEn: ahora },
  });

  return ids;
}
