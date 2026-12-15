import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { Injectable } from '@nestjs/common';
import {
  Prisma,
  TipoDocumentoCliente as TipoDocumentoClientePrisma,
  TipoPersona as TipoPersonaPrisma,
} from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import {
  contiene,
  idExacto,
  LIMITE_OPCIONES,
  terminosDeBusqueda,
} from 'src/common/hexagonal/busqueda';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ClienteDetalle,
  ClienteFiltros,
  ClienteOpcion,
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
  grupo: { select: { id: true, nombre: true } },
  documentos: {
    where: { esFiscal: true },
    take: 1,
    select: { tipo: true, numero: true },
  },
  contactos: {
    where: { esPrincipal: true },
    take: 1,
    select: { nombre: true, telefono: true, correo: true },
  },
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
  creadoPor: { select: { id: true, nombre: true } },
  archivos: {
    orderBy: { id: 'asc' },
    select: {
      id: true,
      archivoId: true,
      tipo: true,
      descripcion: true,
      creadoEn: true,
    },
  },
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
      departamento: { select: { id: true, nombre: true } },
      municipioId: true,
      municipio: { select: { id: true, nombre: true } },
      referencia: true,
      latitud: true,
      longitud: true,
      esPrincipal: true,
    },
  },
} satisfies Prisma.ClienteSelect;

const aResumen = (
  f: Prisma.ClienteGetPayload<{ select: typeof SELECT }>,
): ClienteResumen => {
  const { documentos, contactos, ...base } = f;
  return {
    ...base,
    tipoPersona: TIPOPERSONA_DOMINIO[f.tipoPersona],
    documentoFiscal: documentos[0]
      ? {
          tipo: TIPODOC_DOMINIO[documentos[0].tipo],
          numero: documentos[0].numero,
        }
      : null,
    contactoPrincipal: contactos[0] ?? null,
  };
};

const aDetalle = (
  f: Prisma.ClienteGetPayload<{ select: typeof SELECT_DETALLE }>,
): ClienteDetalle => {
  const { documentos, contactos, direcciones, creadoPor, archivos, ...base } =
    f;
  const fiscal = documentos.find((d) => d.esFiscal);
  const principal = contactos.find((c) => c.esPrincipal);
  return {
    ...aResumen({
      ...base,
      documentos: fiscal ? [{ tipo: fiscal.tipo, numero: fiscal.numero }] : [],
      contactos: principal
        ? [
            {
              nombre: principal.nombre,
              telefono: principal.telefono,
              correo: principal.correo,
            },
          ]
        : [],
    }),
    creadoPor,
    archivos: archivos.map((a) => ({ ...a, tipo: TipoAdjunto[a.tipo] })),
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

  async findOpciones(search: string | null): Promise<ClienteOpcion[]> {
    const filas = await this.transaccional.cliente.cliente.findMany({
      where: { activo: true, AND: this.porTerminos(search) },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: {
        id: true,
        nombre: true,
        nombreComercial: true,
        telefono: true,
        documentos: {
          where: { esFiscal: true },
          take: 1,
          select: { numero: true },
        },
      },
    });
    return filas.map(({ documentos, ...f }) => ({
      ...f,
      documentoFiscal: documentos[0]?.numero ?? null,
    }));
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

  /** Cada palabra buscada debe aparecer en el nombre, un documento, el correo o el teléfono. */
  private porTerminos(search: string | null): Prisma.ClienteWhereInput[] {
    return terminosDeBusqueda(search).map((t) => ({
      OR: [
        { nombre: contiene(t) },
        { nombreComercial: contiene(t) },
        { correo: contiene(t) },
        { telefono: contiene(t) },
        { documentos: { some: { numero: contiene(t) } } },
        ...idExacto(t),
      ],
    }));
  }

  private construirWhere(f: ClienteFiltros): Prisma.ClienteWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.grupoClienteId !== null
        ? { grupoClienteId: f.grupoClienteId }
        : {}),
      ...(f.tipoPersona !== null
        ? { tipoPersona: f.tipoPersona as TipoPersonaPrisma }
        : {}),
      ...(f.esAgenteRetenedor !== null
        ? { esAgenteRetenedor: f.esAgenteRetenedor }
        : {}),
      AND: this.porTerminos(f.search),
    };
  }
}
