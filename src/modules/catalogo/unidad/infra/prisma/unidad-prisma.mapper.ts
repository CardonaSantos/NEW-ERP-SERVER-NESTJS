import { Prisma, UnidadMedida } from '@prisma/client';

import { UnidadEntity } from '../../domain/entities/unidad.entity';

export class UnidadPrismaMapper {
  static toDomain(r: UnidadMedida): UnidadEntity {
    return UnidadEntity.hydrate({
      id: r.id,
      codigo: r.codigo,
      nombre: r.nombre,
      activa: r.activa,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: UnidadEntity,
  ): Prisma.UnidadMedidaUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      codigo: p.codigo,
      nombre: p.nombre,
      activa: p.activa,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: UnidadEntity,
  ): Prisma.UnidadMedidaUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      codigo: p.codigo,
      nombre: p.nombre,
      activa: p.activa,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
