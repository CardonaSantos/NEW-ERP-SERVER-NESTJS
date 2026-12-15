import { Prisma, Atributo } from '@prisma/client';

import { AtributoEntity } from '../../domain/entities/atributo.entity';

export class AtributoPrismaMapper {
  static toDomain(r: Atributo): AtributoEntity {
    return AtributoEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      orden: r.orden,
      activo: r.activo,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: AtributoEntity,
  ): Prisma.AtributoUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      orden: p.orden,
      activo: p.activo,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: AtributoEntity,
  ): Prisma.AtributoUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      orden: p.orden,
      activo: p.activo,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
