import {
  TipoProducto as TipoProductoPrisma,
  Prisma,
  Producto,
} from '@prisma/client';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import { ProductoEntity } from '../../domain/entities/producto.entity';

export const TIPOPRODUCTO_DOMINIO: Record<TipoProductoPrisma, TipoProducto> = {
  BIEN: TipoProducto.BIEN,
  SERVICIO: TipoProducto.SERVICIO,
  KIT: TipoProducto.KIT,
};

export class ProductoPrismaMapper {
  static toDomain(r: Producto): ProductoEntity {
    return ProductoEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      tipo: TIPOPRODUCTO_DOMINIO[r.tipo],
      categoriaId: r.categoriaId,
      marcaId: r.marcaId,
      unidadBaseId: r.unidadBaseId,
      manejaSerie: r.manejaSerie,
      manejaLote: r.manejaLote,
      seVende: r.seVende,
      seCompra: r.seCompra,
      garantiaDias: r.garantiaDias,
      exentoIva: r.exentoIva,
      slug: r.slug,
      activo: r.activo,
      desactivadoEn: r.desactivadoEn,
      creadoPorId: r.creadoPorId,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: ProductoEntity,
  ): Prisma.ProductoUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipo: p.tipo as TipoProductoPrisma,
      categoriaId: p.categoriaId,
      marcaId: p.marcaId,
      unidadBaseId: p.unidadBaseId,
      manejaSerie: p.manejaSerie,
      manejaLote: p.manejaLote,
      seVende: p.seVende,
      seCompra: p.seCompra,
      garantiaDias: p.garantiaDias,
      exentoIva: p.exentoIva,
      slug: p.slug,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      creadoPorId: p.creadoPorId,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: ProductoEntity,
  ): Prisma.ProductoUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipo: p.tipo as TipoProductoPrisma,
      categoriaId: p.categoriaId,
      marcaId: p.marcaId,
      unidadBaseId: p.unidadBaseId,
      manejaSerie: p.manejaSerie,
      manejaLote: p.manejaLote,
      seVende: p.seVende,
      seCompra: p.seCompra,
      garantiaDias: p.garantiaDias,
      exentoIva: p.exentoIva,
      slug: p.slug,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
