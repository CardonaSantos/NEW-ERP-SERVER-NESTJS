import { Prisma } from '@prisma/client';

import { ClienteContactoEntity } from '../../domain/entities/cliente-contacto.entity';

export class ClienteContactoPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: ClienteContactoEntity,
  ): Omit<Prisma.ClienteContactoUncheckedCreateInput, 'clienteId'> {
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
