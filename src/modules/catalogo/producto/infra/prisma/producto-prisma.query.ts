import { Injectable } from '@nestjs/common';
import { Prisma, TipoProducto as TipoProductoPrisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProductoDetalle,
  ProductoFiltros,
  ProductoResumen,
} from '../../application/queries/producto.read-model';
import { ProductoQueryPort } from '../../application/queries/producto-query.port';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';
import { TIPOPRODUCTO_DOMINIO } from './producto-prisma.mapper';
import { TIPOCODIGO_DOMINIO } from './producto-variante-prisma.mapper';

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

const SELECT_DETALLE = {
  ...SELECT,
  variantes: {
    orderBy: [{ esPredeterminada: 'desc' }, { orden: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      sku: true,
      nombre: true,
      esPredeterminada: true,
      pesoGramos: true,
      largoCm: true,
      anchoCm: true,
      altoCm: true,
      orden: true,
      activa: true,
      codigos: {
        orderBy: { id: 'asc' },
        select: { codigo: true, tipo: true, unidadId: true },
      },
    },
  },
} satisfies Prisma.ProductoSelect;

const aResumen = (
  f: Prisma.ProductoGetPayload<{ select: typeof SELECT }>,
): ProductoResumen => ({
  ...f,
  tipo: TIPOPRODUCTO_DOMINIO[f.tipo],
});

const aDetalle = (
  f: Prisma.ProductoGetPayload<{ select: typeof SELECT_DETALLE }>,
): ProductoDetalle => {
  const { variantes, ...base } = f;
  return {
    ...aResumen(base),
    variantes: variantes.map((v) => ({
      ...v,
      largoCm: v.largoCm?.toNumber() ?? null,
      anchoCm: v.anchoCm?.toNumber() ?? null,
      altoCm: v.altoCm?.toNumber() ?? null,
      codigos: v.codigos.map((c) => ({
        ...c,
        tipo: TIPOCODIGO_DOMINIO[c.tipo],
      })),
    })),
  };
};

@Injectable()
export class ProductoPrismaQuery implements ProductoQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ProductoFiltros,
  ): Promise<ResultadoPaginado<ProductoResumen>> {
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

    return crearResultadoPaginado(filas.map(aResumen), total, filtros);
  }

  async findDetail(id: number): Promise<ProductoDetalle | null> {
    const fila = await this.transaccional.cliente.producto.findUnique({
      where: { id },
      select: SELECT_DETALLE,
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
      ...(f.categoriaId !== null ? { categoriaId: f.categoriaId } : {}),
      ...(f.marcaId !== null ? { marcaId: f.marcaId } : {}),
      ...(f.tipo !== null ? { tipo: f.tipo as TipoProductoPrisma } : {}),
      // Por nombre, por SKU o por cualquier código de barras de sus variantes.
      ...(f.search
        ? {
            OR: [
              { nombre: { contains: f.search, mode: 'insensitive' } },
              {
                variantes: {
                  some: {
                    OR: [
                      { sku: { contains: f.search, mode: 'insensitive' } },
                      {
                        codigos: {
                          some: {
                            codigo: { contains: f.search, mode: 'insensitive' },
                          },
                        },
                      },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
    };
  }
}
