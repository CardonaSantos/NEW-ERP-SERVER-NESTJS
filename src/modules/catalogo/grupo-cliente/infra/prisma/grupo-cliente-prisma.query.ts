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
  GrupoClienteDetalle,
  GrupoClienteFiltros,
  GrupoClienteOpcion,
} from '../../application/queries/grupo-cliente.read-model';
import { GrupoClienteQueryPort } from '../../application/queries/grupo-cliente-query.port';
import { OrdenGrupoCliente } from '../../domain/enums/orden-grupo-cliente.enum';

const ORDEN: Record<
  OrdenGrupoCliente,
  (dir: Prisma.SortOrder) => Prisma.GrupoClienteOrderByWithRelationInput
> = {
  [OrdenGrupoCliente.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenGrupoCliente.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nombre: true,
  descripcion: true,
  activo: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.GrupoClienteSelect;

const aDetalle = (
  f: Prisma.GrupoClienteGetPayload<{ select: typeof SELECT }>,
): GrupoClienteDetalle => ({
  ...f,
});

@Injectable()
export class GrupoClientePrismaQuery implements GrupoClienteQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: GrupoClienteFiltros,
  ): Promise<ResultadoPaginado<GrupoClienteDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.grupoCliente.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.grupoCliente.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  findOpciones(search: string | null): Promise<GrupoClienteOpcion[]> {
    return this.transaccional.cliente.grupoCliente.findMany({
      where: {
        activo: true,
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [{ nombre: contiene(t) }],
        })),
      },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: { id: true, nombre: true },
    });
  }

  async findDetail(id: number): Promise<GrupoClienteDetalle | null> {
    const fila = await this.transaccional.cliente.grupoCliente.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.grupoCliente.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(
    f: GrupoClienteFiltros,
  ): Prisma.GrupoClienteWhereInput {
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
