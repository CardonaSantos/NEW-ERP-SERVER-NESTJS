import { Prisma } from '@prisma/client';

import { ClienteDireccionEntity } from '../../domain/entities/cliente-direccion.entity';

export class ClienteDireccionPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: ClienteDireccionEntity,
  ): Omit<Prisma.ClienteDireccionUncheckedCreateInput, 'clienteId'> {
    const p = entity.toPrimitives();
    return {
      alias: p.alias,
      direccion: p.direccion,
      departamentoId: p.departamentoId,
      municipioId: p.municipioId,
      referencia: p.referencia,
      latitud: p.latitud,
      longitud: p.longitud,
      esPrincipal: p.esPrincipal,
    };
  }
}
