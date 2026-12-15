import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  DepartamentoConMunicipios,
  SucursalDetalle,
  SucursalFiltros,
  SucursalListadoItem,
} from '../../application/queries/sucursal.read-model';
import { SucursalQueryPort } from '../../application/queries/sucursal-query.port';
import { OrdenSucursal } from '../../domain/enums/orden-sucursal.enum';

const ORDEN: Record<
  OrdenSucursal,
  (dir: Prisma.SortOrder) => Prisma.SucursalOrderByWithRelationInput
> = {
  [OrdenSucursal.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenSucursal.CODIGO]: (dir) => ({ codigo: dir }),
  [OrdenSucursal.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

@Injectable()
export class SucursalPrismaQuery implements SucursalQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: SucursalFiltros,
  ): Promise<ResultadoPaginado<SucursalListadoItem>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.sucursal.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: {
            id: true,
            codigo: true,
            nombre: true,
            codigoEstablecimientoSat: true,
            activa: true,
            departamento: { select: { nombre: true } },
            municipio: { select: { nombre: true } },
            _count: { select: { usuarios: true } },
          },
        }),
        db.sucursal.count({ where }),
      ]);
    });

    return crearResultadoPaginado(
      filas.map((s) => ({
        id: s.id,
        codigo: s.codigo,
        nombre: s.nombre,
        codigoEstablecimientoSat: s.codigoEstablecimientoSat,
        departamento: s.departamento.nombre,
        municipio: s.municipio.nombre,
        activa: s.activa,
        usuariosAsignados: s._count.usuarios,
      })),
      total,
      filtros,
    );
  }

  async findDetail(id: number): Promise<SucursalDetalle | null> {
    const s = await this.transaccional.cliente.sucursal.findUnique({
      where: { id },
      select: {
        id: true,
        codigo: true,
        nombre: true,
        codigoEstablecimientoSat: true,
        nombreComercial: true,
        direccion: true,
        codigoPostal: true,
        telefono: true,
        activa: true,
        desactivadaEn: true,
        creadoEn: true,
        actualizadoEn: true,
        departamento: { select: { id: true, nombre: true } },
        municipio: { select: { id: true, nombre: true } },
      },
    });
    return s;
  }

  geografia(): Promise<DepartamentoConMunicipios[]> {
    return this.transaccional.cliente.departamento.findMany({
      orderBy: { codigo: 'asc' },
      select: {
        id: true,
        codigo: true,
        nombre: true,
        municipios: {
          orderBy: { nombre: 'asc' },
          select: { id: true, nombre: true },
        },
      },
    });
  }

  private construirWhere(f: SucursalFiltros): Prisma.SucursalWhereInput {
    return {
      ...(f.activa !== null ? { activa: f.activa } : {}),
      ...(f.search
        ? {
            OR: [
              { nombre: { contains: f.search, mode: 'insensitive' } },
              { codigo: { contains: f.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}
