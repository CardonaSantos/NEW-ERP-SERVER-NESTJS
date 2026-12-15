import { Prisma } from '@prisma/client';

import { AtributoValorEntity } from '../../domain/entities/atributo-valor.entity';

export class AtributoValorPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: AtributoValorEntity,
  ): Omit<Prisma.AtributoValorUncheckedCreateInput, 'atributoId'> {
    const p = entity.toPrimitives();
    return {
      valor: p.valor,
      codigoColor: p.codigoColor,
      orden: p.orden,
      activo: p.activo,
    };
  }
}
