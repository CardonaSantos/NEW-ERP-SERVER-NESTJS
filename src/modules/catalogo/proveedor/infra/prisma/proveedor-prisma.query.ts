import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProveedorDetalle,
  ProveedorFiltros,
} from '../../application/queries/proveedor.read-model';
import { ProveedorQueryPort } from '../../application/queries/proveedor-query.port';
import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

const ORDEN: Record<
  OrdenProveedor,
  (dir: Prisma.SortOrder) => Prisma.ProveedorOrderByWithRelationInput
> = {
  [OrdenProveedor.RAZON_SOCIAL]: (dir) => ({ razonSocial: dir }),
  [OrdenProveedor.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  nit: true,
  razonSocial: true,
  nombreComercial: true,
  esExtranjero: true,
  pais: true,
  idTributarioExterno: true,
  afiliacionIvaCodigo: true,
  regimenIsrCodigo: true,
  correo: true,
  telefono: true,
  direccion: true,
  activo: true,
  desactivadoEn: true,
  creadoPorId: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.ProveedorSelect;

const aDetalle = (
  f: Prisma.ProveedorGetPayload<{ select: typeof SELECT }>,
): ProveedorDetalle => ({
  ...f,
});

@Injectable()
export class ProveedorPrismaQuery implements ProveedorQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ProveedorFiltros,
  ): Promise<ResultadoPaginado<ProveedorDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.proveedor.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.proveedor.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  async findDetail(id: number): Promise<ProveedorDetalle | null> {
    const fila = await this.transaccional.cliente.proveedor.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.proveedor.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(f: ProveedorFiltros): Prisma.ProveedorWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.search
        ? {
            OR: [
              { razonSocial: { contains: f.search, mode: 'insensitive' } },
              { nombreComercial: { contains: f.search, mode: 'insensitive' } },
              { nit: { contains: f.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}
