import {
  Prisma,
  ProductoVariante,
  TipoCodigo as TipoCodigoPrisma,
  VarianteCodigo,
} from '@prisma/client';

import { ProductoVarianteEntity } from '../../domain/entities/producto-variante.entity';
import { TipoCodigo } from '../../domain/enums/tipo-codigo.enum';

export const TIPOCODIGO_DOMINIO: Record<TipoCodigoPrisma, TipoCodigo> = {
  BARRAS: TipoCodigo.BARRAS,
  ALTERNO: TipoCodigo.ALTERNO,
};

const TIPOCODIGO_PERSISTENCIA: Record<TipoCodigo, TipoCodigoPrisma> = {
  [TipoCodigo.BARRAS]: 'BARRAS',
  [TipoCodigo.ALTERNO]: 'ALTERNO',
};

type FilaVariante = ProductoVariante & { codigos: VarianteCodigo[] };

export class ProductoVariantePrismaMapper {
  static toDomain(r: FilaVariante): ProductoVarianteEntity {
    return ProductoVarianteEntity.hydrate({
      id: r.id,
      productoId: r.productoId,
      sku: r.sku,
      nombre: r.nombre,
      esPredeterminada: r.esPredeterminada,
      pesoGramos: r.pesoGramos,
      largoCm: r.largoCm?.toNumber() ?? null,
      anchoCm: r.anchoCm?.toNumber() ?? null,
      altoCm: r.altoCm?.toNumber() ?? null,
      orden: r.orden,
      activa: r.activa,
      desactivadaEn: r.desactivadaEn,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
      codigos: r.codigos.map((c) => ({
        codigo: c.codigo,
        tipo: TIPOCODIGO_DOMINIO[c.tipo],
        unidadId: c.unidadId,
      })),
    });
  }

  static codigosData(
    entity: ProductoVarianteEntity,
  ): Omit<Prisma.VarianteCodigoUncheckedCreateInput, 'varianteId'>[] {
    return entity.toPrimitives().codigos.map((c) => ({
      codigo: c.codigo,
      tipo: TIPOCODIGO_PERSISTENCIA[c.tipo],
      unidadId: c.unidadId,
    }));
  }

  static toCreatePersistence(
    entity: ProductoVarianteEntity,
  ): Prisma.ProductoVarianteUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      productoId: p.productoId,
      sku: p.sku,
      nombre: p.nombre,
      esPredeterminada: p.esPredeterminada,
      pesoGramos: p.pesoGramos,
      largoCm: p.largoCm,
      anchoCm: p.anchoCm,
      altoCm: p.altoCm,
      orden: p.orden,
      activa: p.activa,
      desactivadaEn: p.desactivadaEn,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: ProductoVarianteEntity,
  ): Prisma.ProductoVarianteUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      sku: p.sku,
      nombre: p.nombre,
      pesoGramos: p.pesoGramos,
      largoCm: p.largoCm,
      anchoCm: p.anchoCm,
      altoCm: p.altoCm,
      orden: p.orden,
      activa: p.activa,
      desactivadaEn: p.desactivadaEn,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
