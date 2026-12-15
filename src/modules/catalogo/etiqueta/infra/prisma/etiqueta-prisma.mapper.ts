import { Prisma, Etiqueta } from '@prisma/client';

import { EtiquetaEntity } from '../../domain/entities/etiqueta.entity';

export class EtiquetaPrismaMapper {
  static toDomain(r: Etiqueta): EtiquetaEntity {
    return EtiquetaEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: EtiquetaEntity,
  ): Prisma.EtiquetaUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: EtiquetaEntity,
  ): Prisma.EtiquetaUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
