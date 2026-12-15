import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { RolEntity } from '../../domain/entities/rol.entity';
import {
  RolModificadoError,
  RolNombreDuplicadoError,
} from '../../domain/errors/rol.errors';
import { RolRepositoryPort } from '../../domain/ports/rol-repository.port';
import { moduloActivoEn } from 'src/common/modulos/modulo-activo.where';
import { RolPrismaMapper } from './rol-prisma.mapper';

const CON_PERMISOS = {
  permisos: { select: { permiso: { select: { clave: true } } } },
} as const;

function traducirDuplicado(error: unknown): unknown {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
    ? new RolNombreDuplicadoError()
    : error;
}

@Injectable()
export class RolPrismaRepository implements RolRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<RolEntity | null> {
    const r = await this.db.rol.findUnique({
      where: { id },
      include: CON_PERMISOS,
    });
    return r ? RolPrismaMapper.toDomain(r) : null;
  }

  async create(entity: RolEntity): Promise<RolEntity> {
    try {
      const creado = await this.db.rol.create({
        data: {
          ...RolPrismaMapper.toPersistence(entity),
          creadoEn: entity.toPrimitives().creadoEn,
        },
        select: { id: true },
      });
      await this.reemplazarPermisos(creado.id, entity.permisos);
      return (await this.findById(creado.id))!;
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: RolEntity, leidoEn: Date): Promise<RolEntity> {
    try {
      const { count } = await this.db.rol.updateMany({
        where: { id: entity.id!, actualizadoEn: leidoEn },
        data: RolPrismaMapper.toPersistence(entity),
      });
      if (count !== 1) throw new RolModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    await this.reemplazarPermisos(entity.id!, entity.permisos);
    return (await this.findById(entity.id!))!;
  }

  async delete(id: number): Promise<void> {
    await this.db.rol.delete({ where: { id } });
  }

  async tieneAsignaciones(id: number): Promise<boolean> {
    return (await this.db.usuarioSucursal.count({ where: { rolId: id } })) > 0;
  }

  async permisosAsignables(claves: string[], ahora: Date): Promise<string[]> {
    const permisos = await this.db.permiso.findMany({
      where: {
        clave: { in: claves },
        retiradoEn: null,
        modulo: moduloActivoEn(ahora),
      },
      select: { clave: true },
    });
    return permisos.map((p) => p.clave);
  }

  async permisosBase(): Promise<string[]> {
    const permisos = await this.db.permiso.findMany({
      where: { retiradoEn: null, modulo: { esBase: true } },
      select: { clave: true },
    });
    return permisos.map((p) => p.clave);
  }

  /** Deja en RolPermiso exactamente las claves dadas. */
  private async reemplazarPermisos(rolId: number, claves: string[]) {
    await this.db.rolPermiso.deleteMany({
      where: { rolId, permiso: { clave: { notIn: claves } } },
    });

    const permisos = await this.db.permiso.findMany({
      where: { clave: { in: claves } },
      select: { id: true },
    });

    await this.db.rolPermiso.createMany({
      data: permisos.map((p) => ({ rolId, permisoId: p.id })),
      skipDuplicates: true,
    });
  }
}
