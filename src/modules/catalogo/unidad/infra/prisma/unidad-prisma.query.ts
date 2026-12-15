import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import {
  contiene,
  LIMITE_OPCIONES,
  terminosDeBusqueda,
} from 'src/common/hexagonal/busqueda';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  UnidadDetalle,
  UnidadFiltros,
  UnidadOpcion,
} from '../../application/queries/unidad.read-model';
import { UnidadQueryPort } from '../../application/queries/unidad-query.port';
import { OrdenUnidad } from '../../domain/enums/orden-unidad.enum';

const ORDEN: Record<
  OrdenUnidad,
  (dir: Prisma.SortOrder) => Prisma.UnidadMedidaOrderByWithRelationInput
> = {
  [OrdenUnidad.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenUnidad.CODIGO]: (dir) => ({ codigo: dir }),
  [OrdenUnidad.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  codigo: true,
  nombre: true,
  activa: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.UnidadMedidaSelect;

const aDetalle = (
  f: Prisma.UnidadMedidaGetPayload<{ select: typeof SELECT }>,
): UnidadDetalle => ({
  ...f,
});

@Injectable()
export class UnidadPrismaQuery implements UnidadQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: UnidadFiltros,
  ): Promise<ResultadoPaginado<UnidadDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.unidadMedida.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.unidadMedida.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  findOpciones(search: string | null): Promise<UnidadOpcion[]> {
    return this.transaccional.cliente.unidadMedida.findMany({
      where: {
        activa: true,
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [{ codigo: contiene(t) }, { nombre: contiene(t) }],
        })),
      },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: { id: true, codigo: true, nombre: true },
    });
  }

  async findDetail(id: number): Promise<UnidadDetalle | null> {
    const fila = await this.transaccional.cliente.unidadMedida.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.unidadMedida.count({
      where: { id: { in: ids }, activa: true },
    });
  }

  private construirWhere(f: UnidadFiltros): Prisma.UnidadMedidaWhereInput {
    return {
      ...(f.activa !== null ? { activa: f.activa } : {}),
      ...(f.search
        ? {
            OR: [
              { nombre: { contains: f.search, mode: 'insensitive' } },
              { codigo: { contains: f.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}
