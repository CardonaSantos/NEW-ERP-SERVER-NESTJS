import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { RolQueryPort } from '../../application/queries/rol-query.port';
import {
  ModuloConPermisos,
  RolDetalle,
  RolListadoItem,
} from '../../application/queries/rol.read-model';
import { moduloActivoEn } from 'src/common/modulos/modulo-activo.where';

@Injectable()
export class RolPrismaQuery implements RolQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findAll(): Promise<RolListadoItem[]> {
    const roles = await this.transaccional.cliente.rol.findMany({
      orderBy: [{ esSistema: 'desc' }, { nombre: 'asc' }],
      select: {
        id: true,
        nombre: true,
        descripcion: true,
        esSistema: true,
        _count: { select: { permisos: true, asignaciones: true } },
      },
    });

    return roles.map((r) => ({
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      esSistema: r.esSistema,
      permisos: r._count.permisos,
      usuarios: r._count.asignaciones,
    }));
  }

  async findDetail(id: number): Promise<RolDetalle | null> {
    const r = await this.transaccional.cliente.rol.findUnique({
      where: { id },
      select: {
        id: true,
        nombre: true,
        descripcion: true,
        plantillaClave: true,
        esSistema: true,
        creadoEn: true,
        actualizadoEn: true,
        permisos: {
          select: { permiso: { select: { clave: true } } },
          orderBy: { permiso: { clave: 'asc' } },
        },
        _count: { select: { asignaciones: true } },
      },
    });
    if (!r) return null;

    return {
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      plantillaClave: r.plantillaClave,
      esSistema: r.esSistema,
      permisos: r.permisos.map((p) => p.permiso.clave),
      usuarios: r._count.asignaciones,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    };
  }

  async catalogoPermisos(ahora: Date): Promise<ModuloConPermisos[]> {
    const modulos = await this.transaccional.cliente.modulo.findMany({
      where: moduloActivoEn(ahora),
      orderBy: [{ orden: 'asc' }, { clave: 'asc' }],
      select: {
        clave: true,
        nombre: true,
        permisos: {
          where: { retiradoEn: null },
          orderBy: [{ recurso: 'asc' }, { accion: 'asc' }],
          select: {
            clave: true,
            recurso: true,
            accion: true,
            descripcion: true,
            porSucursal: true,
            requiereAutorizacion: true,
          },
        },
      },
    });

    return modulos;
  }
}
