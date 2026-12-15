import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { UsuarioQueryPort } from '../../application/queries/usuario-query.port';
import {
  UsuarioDetalle,
  UsuarioFiltros,
  UsuarioListadoItem,
} from '../../application/queries/usuario.read-model';
import { OrdenUsuario } from '../../domain/enums/orden-usuario.enum';

const ORDEN: Record<
  OrdenUsuario,
  (dir: Prisma.SortOrder) => Prisma.UsuarioOrderByWithRelationInput
> = {
  [OrdenUsuario.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenUsuario.CORREO]: (dir) => ({ correo: dir }),
  [OrdenUsuario.CREADO_EN]: (dir) => ({ creadoEn: dir }),
  [OrdenUsuario.ULTIMO_LOGIN_EN]: (dir) => ({
    ultimoLoginEn: { sort: dir, nulls: 'last' },
  }),
};

const SELECT_ITEM = {
  id: true,
  correo: true,
  nombre: true,
  activo: true,
  debeCambiarContrasena: true,
  ultimoLoginEn: true,
  perfil: { select: { puesto: true } },
  sucursales: {
    orderBy: { sucursal: { nombre: 'asc' } },
    select: {
      sucursal: {
        select: { id: true, codigo: true, nombre: true, activa: true },
      },
      rol: { select: { id: true, nombre: true } },
    },
  },
} satisfies Prisma.UsuarioSelect;

type FilaItem = Prisma.UsuarioGetPayload<{ select: typeof SELECT_ITEM }>;

function aItem(u: FilaItem): UsuarioListadoItem {
  return {
    id: u.id,
    correo: u.correo,
    nombre: u.nombre,
    puesto: u.perfil?.puesto ?? null,
    activo: u.activo,
    debeCambiarContrasena: u.debeCambiarContrasena,
    ultimoLoginEn: u.ultimoLoginEn,
    asignaciones: u.sucursales.map((s) => ({
      sucursal: s.sucursal,
      rol: s.rol,
    })),
  };
}

@Injectable()
export class UsuarioPrismaQuery implements UsuarioQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: UsuarioFiltros,
  ): Promise<ResultadoPaginado<UsuarioListadoItem>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.usuario.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT_ITEM,
        }),
        db.usuario.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aItem), total, filtros);
  }

  async findDetail(id: number): Promise<UsuarioDetalle | null> {
    const u = await this.transaccional.cliente.usuario.findFirst({
      where: { id, eliminadoEn: null },
      select: {
        ...SELECT_ITEM,
        desactivadoEn: true,
        creadoEn: true,
        actualizadoEn: true,
        perfil: {
          select: {
            nombres: true,
            apellidos: true,
            telefono: true,
            puesto: true,
          },
        },
      },
    });
    if (!u) return null;

    return {
      ...aItem(u),
      nombres: u.perfil?.nombres ?? u.nombre,
      apellidos: u.perfil?.apellidos ?? null,
      telefono: u.perfil?.telefono ?? null,
      desactivadoEn: u.desactivadoEn,
      creadoEn: u.creadoEn,
      actualizadoEn: u.actualizadoEn,
    };
  }

  private construirWhere(f: UsuarioFiltros): Prisma.UsuarioWhereInput {
    const asignacion: Prisma.UsuarioSucursalWhereInput = {
      ...(f.sucursalId !== null ? { sucursalId: f.sucursalId } : {}),
      ...(f.rolId !== null ? { rolId: f.rolId } : {}),
    };

    return {
      eliminadoEn: null,
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.sucursalId !== null || f.rolId !== null
        ? { sucursales: { some: asignacion } }
        : {}),
      ...(f.search
        ? {
            OR: [
              { nombre: { contains: f.search, mode: 'insensitive' } },
              { correo: { contains: f.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}
