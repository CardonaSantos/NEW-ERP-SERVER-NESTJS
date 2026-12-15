import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import {
  contiene,
  idExacto,
  terminosDeBusqueda,
} from 'src/common/hexagonal/busqueda';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  CategoriaDetalle,
  CategoriaFiltros,
  CategoriaPlana,
} from '../../application/queries/categoria.read-model';
import { CategoriaQueryPort } from '../../application/queries/categoria-query.port';
import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';

const ORDEN: Record<
  OrdenCategoria,
  (dir: Prisma.SortOrder) => Prisma.CategoriaOrderByWithRelationInput
> = {
  [OrdenCategoria.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenCategoria.ORDEN]: (dir) => ({ orden: dir }),
  [OrdenCategoria.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  padreId: true,
  nombre: true,
  slug: true,
  descripcion: true,
  orden: true,
  activa: true,
  creadoEn: true,
  actualizadoEn: true,
  imagenArchivoId: true,
  padre: { select: { id: true, nombre: true } },
  _count: { select: { hijas: true, productos: true } },
} satisfies Prisma.CategoriaSelect;

const aDetalle = (
  f: Prisma.CategoriaGetPayload<{ select: typeof SELECT }>,
): CategoriaDetalle => {
  const { _count, ...base } = f;
  return {
    ...base,
    totalHijas: _count.hijas,
    totalProductos: _count.productos,
  };
};

@Injectable()
export class CategoriaPrismaQuery implements CategoriaQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: CategoriaFiltros,
  ): Promise<ResultadoPaginado<CategoriaDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.categoria.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.categoria.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  findTodas(soloActivas: boolean): Promise<CategoriaPlana[]> {
    return this.transaccional.cliente.categoria.findMany({
      where: soloActivas ? { activa: true } : {},
      orderBy: [{ orden: 'asc' }, { nombre: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        padreId: true,
        nombre: true,
        slug: true,
        orden: true,
        activa: true,
      },
    });
  }

  async findDetail(id: number): Promise<CategoriaDetalle | null> {
    const fila = await this.transaccional.cliente.categoria.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.categoria.count({
      where: { id: { in: ids }, activa: true },
    });
  }

  private construirWhere(f: CategoriaFiltros): Prisma.CategoriaWhereInput {
    return {
      ...(f.activa !== null ? { activa: f.activa } : {}),
      ...(f.soloRaiz ? { padreId: null } : {}),
      ...(f.padreId !== null ? { padreId: f.padreId } : {}),
      AND: terminosDeBusqueda(f.search).map((t) => ({
        OR: [
          { nombre: contiene(t) },
          { slug: contiene(t) },
          { padre: { nombre: contiene(t) } },
          ...idExacto(t),
        ],
      })),
    };
  }
}
