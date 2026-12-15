import { Prisma } from '@prisma/client';

import { ProveedorContactoEntity } from '../../domain/entities/proveedor-contacto.entity';

export class ProveedorContactoPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: ProveedorContactoEntity,
  ): Omit<Prisma.ProveedorContactoUncheckedCreateInput, 'proveedorId'> {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      puesto: p.puesto,
      telefono: p.telefono,
      correo: p.correo,
      esPrincipal: p.esPrincipal,
    };
  }
}
