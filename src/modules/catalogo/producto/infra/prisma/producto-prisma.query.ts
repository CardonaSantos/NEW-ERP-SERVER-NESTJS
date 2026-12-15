import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProductoDetalle,
  ProductoFiltros,
} from '../../application/queries/producto.read-model';
import { ProductoQueryPort } from '../../application/queries/producto-query.port';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';
import { TIPOPRODUCTO_DOMINIO } from './producto-prisma.mapper';

const ORDEN: Record<
  OrdenProducto,
  (dir: Prisma.SortOrder) => Prisma.ProductoOrderByWithRelationInput
> = {
  [OrdenProducto.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenProducto.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nombre: true,
  descripcion: true,
  tipo: true,
  categoriaId: true,
  marcaId: true,
  unidadBaseId: true,
  manejaSerie: true,
  manejaLote: true,
  seVende: true,
  seCompra: true,
  garantiaDias: true,
  exentoIva: true,
  slug: true,
  activo: true,
  desactivadoEn: true,
  creadoPorId: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.ProductoSelect;

const aDetalle = (
  f: Prisma.ProductoGetPayload<{ select: typeof SELECT }>,
): ProductoDetalle => ({
  ...f,
  tipo: TIPOPRODUCTO_DOMINIO[f.tipo],
});

@Injectable()
export class ProductoPrismaQuery implements ProductoQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ProductoFiltros,
  ): Promise<ResultadoPaginado<ProductoDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.producto.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.producto.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  async findDetail(id: number): Promise<ProductoDetalle | null> {
    const fila = await this.transaccional.cliente.producto.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.producto.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(f: ProductoFiltros): Prisma.ProductoWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.search
        ? {
            OR: [{ nombre: { contains: f.search, mode: 'insensitive' } }],
          }
        : {}),
    };
  }
}
