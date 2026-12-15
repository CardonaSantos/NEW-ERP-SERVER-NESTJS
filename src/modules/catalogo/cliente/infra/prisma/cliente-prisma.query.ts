import { Injectable } from '@nestjs/common';
import {
  Prisma,
  TipoDocumentoCliente as TipoDocumentoClientePrisma,
} from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ClienteDetalle,
  ClienteFiltros,
  ClienteResumen,
} from '../../application/queries/cliente.read-model';
import { ClienteQueryPort } from '../../application/queries/cliente-query.port';
import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';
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

const TIPODOC_DOMINIO: Record<
  TipoDocumentoClientePrisma,
  TipoDocumentoCliente
> = {
  NIT: TipoDocumentoCliente.NIT,
  CUI: TipoDocumentoCliente.CUI,
  EXT: TipoDocumentoCliente.EXT,
};

const SELECT_DETALLE = {
  ...SELECT,
  documentos: {
    orderBy: { id: 'asc' },
    select: { id: true, tipo: true, numero: true, esFiscal: true },
  },
  contactos: {
    orderBy: { id: 'asc' },
    select: {
      id: true,
      nombre: true,
      puesto: true,
      telefono: true,
      correo: true,
      esPrincipal: true,
    },
  },
  direcciones: {
    orderBy: { id: 'asc' },
    select: {
      id: true,
      alias: true,
      direccion: true,
      departamentoId: true,
      municipioId: true,
      referencia: true,
      latitud: true,
      longitud: true,
      esPrincipal: true,
    },
  },
} satisfies Prisma.ClienteSelect;

const aResumen = (
  f: Prisma.ClienteGetPayload<{ select: typeof SELECT }>,
): ClienteResumen => ({
  ...f,
  tipoPersona: TIPOPERSONA_DOMINIO[f.tipoPersona],
});

const aDetalle = (
  f: Prisma.ClienteGetPayload<{ select: typeof SELECT_DETALLE }>,
): ClienteDetalle => {
  const { documentos, contactos, direcciones, ...base } = f;
  return {
    ...aResumen(base),
    documentos: documentos.map((d) => ({
      ...d,
      tipo: TIPODOC_DOMINIO[d.tipo],
    })),
    contactos,
    direcciones: direcciones.map((d) => ({
      ...d,
      latitud: d.latitud?.toString() ?? null,
      longitud: d.longitud?.toString() ?? null,
    })),
  };
};

@Injectable()
export class ClientePrismaQuery implements ClienteQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ClienteFiltros,
  ): Promise<ResultadoPaginado<ClienteResumen>> {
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

    return crearResultadoPaginado(filas.map(aResumen), total, filtros);
  }

  async findDetail(id: number): Promise<ClienteDetalle | null> {
    const fila = await this.transaccional.cliente.cliente.findUnique({
      where: { id },
      select: SELECT_DETALLE,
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
