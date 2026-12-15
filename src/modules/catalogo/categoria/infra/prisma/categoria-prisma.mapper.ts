import { Prisma, Categoria } from '@prisma/client';

import { CategoriaEntity } from '../../domain/entities/categoria.entity';

export class CategoriaPrismaMapper {
  static toDomain(r: Categoria): CategoriaEntity {
    return CategoriaEntity.hydrate({
      id: r.id,
      padreId: r.padreId,
      nombre: r.nombre,
      slug: r.slug,
      descripcion: r.descripcion,
      orden: r.orden,
      activa: r.activa,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: CategoriaEntity,
  ): Prisma.CategoriaUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      padreId: p.padreId,
      nombre: p.nombre,
      slug: p.slug,
      descripcion: p.descripcion,
      orden: p.orden,
      activa: p.activa,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: CategoriaEntity,
  ): Prisma.CategoriaUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      padreId: p.padreId,
      nombre: p.nombre,
      slug: p.slug,
      descripcion: p.descripcion,
      orden: p.orden,
      activa: p.activa,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
