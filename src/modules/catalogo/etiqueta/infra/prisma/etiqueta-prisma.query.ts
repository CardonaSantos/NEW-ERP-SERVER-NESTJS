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
  EtiquetaDetalle,
  EtiquetaFiltros,
  EtiquetaOpcion,
} from '../../application/queries/etiqueta.read-model';
import { EtiquetaQueryPort } from '../../application/queries/etiqueta-query.port';
import { OrdenEtiqueta } from '../../domain/enums/orden-etiqueta.enum';

const ORDEN: Record<
  OrdenEtiqueta,
  (dir: Prisma.SortOrder) => Prisma.EtiquetaOrderByWithRelationInput
> = {
  [OrdenEtiqueta.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenEtiqueta.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nombre: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.EtiquetaSelect;

const aDetalle = (
  f: Prisma.EtiquetaGetPayload<{ select: typeof SELECT }>,
): EtiquetaDetalle => ({
  ...f,
});

@Injectable()
export class EtiquetaPrismaQuery implements EtiquetaQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: EtiquetaFiltros,
  ): Promise<ResultadoPaginado<EtiquetaDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.etiqueta.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.etiqueta.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  findOpciones(search: string | null): Promise<EtiquetaOpcion[]> {
    return this.transaccional.cliente.etiqueta.findMany({
      where: {
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [{ nombre: contiene(t) }],
        })),
      },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: { id: true, nombre: true },
    });
  }

  async findDetail(id: number): Promise<EtiquetaDetalle | null> {
    const fila = await this.transaccional.cliente.etiqueta.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.etiqueta.count({
      where: { id: { in: ids } },
    });
  }

  private construirWhere(f: EtiquetaFiltros): Prisma.EtiquetaWhereInput {
    return {
      ...(f.search
        ? {
            OR: [{ nombre: { contains: f.search, mode: 'insensitive' } }],
          }
        : {}),
    };
  }
}
