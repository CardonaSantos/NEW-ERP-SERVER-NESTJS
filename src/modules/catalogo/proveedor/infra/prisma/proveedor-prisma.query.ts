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
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProveedorDetalle,
  ProveedorFiltros,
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
): ProveedorResumen => ({
  ...f,
});

const aDetalle = (
  f: Prisma.ProveedorGetPayload<{ select: typeof SELECT_DETALLE }>,
): ProveedorDetalle => {
  const { contactos, cuentas, ...base } = f;
  return {
    ...aResumen(base),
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
