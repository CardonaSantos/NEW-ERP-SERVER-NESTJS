import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ClienteDetalle,
  ClienteFiltros,
} from '../../application/queries/cliente.read-model';
import { ClienteQueryPort } from '../../application/queries/cliente-query.port';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';
import { TIPOPERSONA_DOMINIO } from './cliente-prisma.mapper';

const ORDEN: Record<
  OrdenCliente,
  (dir: Prisma.SortOrder) => Prisma.ClienteOrderByWithRelationInput
> = {
  [OrdenCliente.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenCliente.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const SELECT = {
  id: true,
  tipoPersona: true,
  nombre: true,
  nombreComercial: true,
  correo: true,
  telefono: true,
  grupoClienteId: true,
  esAgenteRetenedor: true,
  notas: true,
  activo: true,
  desactivadoEn: true,
  creadoPorId: true,
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.ClienteSelect;

const aDetalle = (
  f: Prisma.ClienteGetPayload<{ select: typeof SELECT }>,
): ClienteDetalle => ({
  ...f,
  tipoPersona: TIPOPERSONA_DOMINIO[f.tipoPersona],
});

@Injectable()
export class ClientePrismaQuery implements ClienteQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ClienteFiltros,
  ): Promise<ResultadoPaginado<ClienteDetalle>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.cliente.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.cliente.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aDetalle), total, filtros);
  }

  async findDetail(id: number): Promise<ClienteDetalle | null> {
    const fila = await this.transaccional.cliente.cliente.findUnique({
      where: { id },
      select: SELECT,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.cliente.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(f: ClienteFiltros): Prisma.ClienteWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.search
        ? {
            OR: [
              { nombre: { contains: f.search, mode: 'insensitive' } },
              { nombreComercial: { contains: f.search, mode: 'insensitive' } },
              { correo: { contains: f.search, mode: 'insensitive' } },
              { telefono: { contains: f.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}
