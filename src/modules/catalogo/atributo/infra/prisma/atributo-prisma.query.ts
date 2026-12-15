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
  AtributoDetalle,
  AtributoFiltros,
  AtributoOpcion,
  AtributoResumen,
} from '../../application/queries/atributo.read-model';
import { AtributoQueryPort } from '../../application/queries/atributo-query.port';
import { OrdenAtributo } from '../../domain/enums/orden-atributo.enum';

const ORDEN: Record<
  OrdenAtributo,
  (dir: Prisma.SortOrder) => Prisma.AtributoOrderByWithRelationInput
> = {
  [OrdenAtributo.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenAtributo.ORDEN]: (dir) => ({ orden: dir }),
  [OrdenAtributo.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nombre: true,
  orden: true,
  activo: true,
  creadoEn: true,
  actualizadoEn: true,
  _count: { select: { valores: true } },
} satisfies Prisma.AtributoSelect;

const SELECT_DETALLE = {
  ...SELECT,
  valores: {
    orderBy: [{ orden: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      valor: true,
      codigoColor: true,
      orden: true,
      activo: true,
    },
  },
} satisfies Prisma.AtributoSelect;

const aResumen = (
  f: Prisma.AtributoGetPayload<{ select: typeof SELECT }>,
): AtributoResumen => {
  const { _count, ...base } = f;
  return { ...base, totalValores: _count.valores };
};

const aDetalle = (
  f: Prisma.AtributoGetPayload<{ select: typeof SELECT_DETALLE }>,
): AtributoDetalle => {
  const { valores, ...base } = f;
  return { ...aResumen(base), valores };
};

@Injectable()
export class AtributoPrismaQuery implements AtributoQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: AtributoFiltros,
  ): Promise<ResultadoPaginado<AtributoResumen>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.atributo.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.atributo.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aResumen), total, filtros);
  }

  findOpciones(search: string | null): Promise<AtributoOpcion[]> {
    return this.transaccional.cliente.atributo.findMany({
      where: {
        activo: true,
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [
            { nombre: contiene(t) },
            { valores: { some: { valor: contiene(t) } } },
          ],
        })),
      },
      orderBy: [{ orden: 'asc' }, { nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: {
        id: true,
        nombre: true,
        valores: {
          where: { activo: true },
          orderBy: [{ orden: 'asc' }, { id: 'asc' }],
          select: { id: true, valor: true, codigoColor: true },
        },
      },
    });
  }

  async findDetail(id: number): Promise<AtributoDetalle | null> {
    const fila = await this.transaccional.cliente.atributo.findUnique({
      where: { id },
      select: SELECT_DETALLE,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.atributo.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(f: AtributoFiltros): Prisma.AtributoWhereInput {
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
