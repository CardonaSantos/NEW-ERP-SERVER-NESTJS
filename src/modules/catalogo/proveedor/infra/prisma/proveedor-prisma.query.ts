import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { Injectable } from '@nestjs/common';
import {
  MonedaCuenta as MonedaCuentaPrisma,
  Prisma,
  TipoCuentaBancaria as TipoCuentaBancariaPrisma,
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
  ProveedorDetalle,
  ProveedorFiltros,
  ProveedorOpcion,
  ProveedorResumen,
} from '../../application/queries/proveedor.read-model';
import { ProveedorQueryPort } from '../../application/queries/proveedor-query.port';
import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';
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
  afiliacionIva: { select: { codigo: true, nombre: true } },
  regimenIsr: { select: { codigo: true, nombre: true } },
  contactos: {
    where: { esPrincipal: true },
    take: 1,
    select: { nombre: true, telefono: true, correo: true },
  },
} satisfies Prisma.ProveedorSelect;

const TIPOCUENTA_DOMINIO: Record<TipoCuentaBancariaPrisma, TipoCuentaBancaria> =
  {
    MONETARIA: TipoCuentaBancaria.MONETARIA,
    AHORRO: TipoCuentaBancaria.AHORRO,
  };

const MONEDA_DOMINIO: Record<MonedaCuentaPrisma, MonedaCuenta> = {
  GTQ: MonedaCuenta.GTQ,
  USD: MonedaCuenta.USD,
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
  variantes: {
    orderBy: { varianteId: 'asc' },
    select: {
      codigoProveedor: true,
      esPrincipal: true,
      variante: {
        select: {
          id: true,
          productoId: true,
          sku: true,
          nombre: true,
          producto: { select: { nombre: true } },
        },
      },
    },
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
  cuentas: {
    orderBy: { id: 'asc' },
    select: {
      id: true,
      banco: true,
      numero: true,
      tipo: true,
      moneda: true,
      titular: true,
      esPrincipal: true,
      activa: true,
    },
  },
} satisfies Prisma.ProveedorSelect;

const aResumen = (
  f: Prisma.ProveedorGetPayload<{ select: typeof SELECT }>,
): ProveedorResumen => {
  const { contactos, ...base } = f;
  return { ...base, contactoPrincipal: contactos[0] ?? null };
};

const aDetalle = (
  f: Prisma.ProveedorGetPayload<{ select: typeof SELECT_DETALLE }>,
): ProveedorDetalle => {
  const { contactos, cuentas, creadoPor, variantes, archivos, ...base } = f;
  const principal = contactos.find((c) => c.esPrincipal);
  return {
    ...aResumen({
      ...base,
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
    variantes: variantes.map((v) => ({
      varianteId: v.variante.id,
      productoId: v.variante.productoId,
      sku: v.variante.sku,
      nombre: v.variante.nombre
        ? `${v.variante.producto.nombre} — ${v.variante.nombre}`
        : v.variante.producto.nombre,
      codigoProveedor: v.codigoProveedor,
      esPrincipal: v.esPrincipal,
    })),
    contactos,
    cuentas: cuentas.map((c) => ({
      ...c,
      tipo: TIPOCUENTA_DOMINIO[c.tipo],
      moneda: MONEDA_DOMINIO[c.moneda],
    })),
  };
};

@Injectable()
export class ProveedorPrismaQuery implements ProveedorQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ProveedorFiltros,
  ): Promise<ResultadoPaginado<ProveedorResumen>> {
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

    return crearResultadoPaginado(filas.map(aResumen), total, filtros);
  }

  findOpciones(search: string | null): Promise<ProveedorOpcion[]> {
    return this.transaccional.cliente.proveedor
      .findMany({
        where: { activo: true, AND: this.porTerminos(search) },
        orderBy: [{ razonSocial: 'asc' }, { id: 'asc' }],
        take: LIMITE_OPCIONES,
        select: {
          id: true,
          razonSocial: true,
          nombreComercial: true,
          nit: true,
          esExtranjero: true,
        },
      })
      .then((filas) =>
        filas.map(({ razonSocial, ...f }) => ({ ...f, nombre: razonSocial })),
      );
  }

  async findDetail(id: number): Promise<ProveedorDetalle | null> {
    const fila = await this.transaccional.cliente.proveedor.findUnique({
      where: { id },
      select: SELECT_DETALLE,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.proveedor.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  /** Cada palabra buscada debe aparecer en la razón social, el nombre comercial, el NIT o la identificación externa. */
  private porTerminos(search: string | null): Prisma.ProveedorWhereInput[] {
    return terminosDeBusqueda(search).map((t) => ({
      OR: [
        { razonSocial: contiene(t) },
        { nombreComercial: contiene(t) },
        { nit: contiene(t) },
        { idTributarioExterno: contiene(t) },
        ...idExacto(t),
      ],
    }));
  }

  private construirWhere(f: ProveedorFiltros): Prisma.ProveedorWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.esExtranjero !== null ? { esExtranjero: f.esExtranjero } : {}),
      ...(f.afiliacionIvaCodigo !== null
        ? { afiliacionIvaCodigo: f.afiliacionIvaCodigo }
        : {}),
      AND: this.porTerminos(f.search),
    };
  }
}
