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
  MarcaDetalle,
  MarcaFiltros,
  MarcaOpcion,
} from '../../application/queries/marca.read-model';
import { MarcaQueryPort } from '../../application/queries/marca-query.port';
import { OrdenMarca } from '../../domain/enums/orden-marca.enum';

const ORDEN: Record<
  OrdenMarca,
  (dir: Prisma.SortOrder) => Prisma.MarcaOrderByWithRelationInput
> = {
  [OrdenMarca.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenMarca.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nombre: true,
  activa: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.MarcaSelect;

const aDetalle = (
  f: Prisma.MarcaGetPayload<{ select: typeof SELECT }>,
): MarcaDetalle => ({
  ...f,
});

@Injectable()
export class MarcaPrismaQuery implements MarcaQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: MarcaFiltros,
  ): Promise<ResultadoPaginado<MarcaDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.marca.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.marca.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  findOpciones(search: string | null): Promise<MarcaOpcion[]> {
    return this.transaccional.cliente.marca.findMany({
      where: {
        activa: true,
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [{ nombre: contiene(t) }],
        })),
      },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: { id: true, nombre: true },
    });
  }

  async findDetail(id: number): Promise<MarcaDetalle | null> {
    const fila = await this.transaccional.cliente.marca.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.marca.count({
      where: { id: { in: ids }, activa: true },
    });
  }

  private construirWhere(f: MarcaFiltros): Prisma.MarcaWhereInput {
    return {
      ...(f.activa !== null ? { activa: f.activa } : {}),
      ...(f.search
        ? {
            OR: [{ nombre: { contains: f.search, mode: 'insensitive' } }],
          }
        : {}),
    };
  }
}
