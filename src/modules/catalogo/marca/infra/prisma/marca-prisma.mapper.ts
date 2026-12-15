import { Prisma, Marca } from '@prisma/client';

import { MarcaEntity } from '../../domain/entities/marca.entity';

export class MarcaPrismaMapper {
  static toDomain(r: Marca): MarcaEntity {
    return MarcaEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      activa: r.activa,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: MarcaEntity,
  ): Prisma.MarcaUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      activa: p.activa,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: MarcaEntity,
  ): Prisma.MarcaUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      activa: p.activa,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
