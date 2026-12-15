import { Prisma, GrupoCliente } from '@prisma/client';

import { GrupoClienteEntity } from '../../domain/entities/grupo-cliente.entity';

export class GrupoClientePrismaMapper {
  static toDomain(r: GrupoCliente): GrupoClienteEntity {
    return GrupoClienteEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      activo: r.activo,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: GrupoClienteEntity,
  ): Prisma.GrupoClienteUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      descripcion: p.descripcion,
      activo: p.activo,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: GrupoClienteEntity,
  ): Prisma.GrupoClienteUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      descripcion: p.descripcion,
      activo: p.activo,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
