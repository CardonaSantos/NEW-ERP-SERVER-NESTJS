import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { UsuarioEntity } from '../../domain/entities/usuario.entity';
import {
  UsuarioCorreoDuplicadoError,
  UsuarioModificadoError,
} from '../../domain/errors/usuario.errors';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';
import { AsignacionPedida } from '../../domain/props/usuario.props';
import { INCLUDE_USUARIO, UsuarioPrismaMapper } from './usuario-prisma.mapper';

function traducirDuplicado(error: unknown): unknown {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
    ? new UsuarioCorreoDuplicadoError()
    : error;
}

/** Administrador = usuario activo con el rol de sistema en una sucursal activa. */
const ES_ADMINISTRADOR: Prisma.UsuarioSucursalWhereInput = {
  rol: { esSistema: true, activo: true },
  sucursal: { activa: true },
};

@Injectable()
export class UsuarioPrismaRepository implements UsuarioRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<UsuarioEntity | null> {
    const r = await this.db.usuario.findFirst({
      where: { id, eliminadoEn: null },
      include: INCLUDE_USUARIO,
    });
    return r ? UsuarioPrismaMapper.toDomain(r) : null;
  }

  async findByCorreo(correo: string): Promise<UsuarioEntity | null> {
    const r = await this.db.usuario.findUnique({
      where: { correo },
      include: INCLUDE_USUARIO,
    });
    return r ? UsuarioPrismaMapper.toDomain(r) : null;
  }

  async create(entity: UsuarioEntity): Promise<UsuarioEntity> {
    const p = entity.toPrimitives();
    try {
      const r = await this.db.usuario.create({
        data: {
          ...UsuarioPrismaMapper.toUsuarioPersistence(entity),
          creadoEn: p.creadoEn,
          perfil: { create: UsuarioPrismaMapper.toPerfilPersistence(entity) },
          sucursales: {
            create: p.asignaciones.map((a) => ({
              sucursalId: a.sucursalId,
              rolId: a.rolId,
              asignadoPorId: a.asignadoPorId,
              asignadoEn: a.asignadoEn,
            })),
          },
        },
        include: INCLUDE_USUARIO,
      });
      return UsuarioPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: UsuarioEntity, leidoEn: Date): Promise<UsuarioEntity> {
    const id = entity.id!;
    const p = entity.toPrimitives();

    try {
      const { count } = await this.db.usuario.updateMany({
        where: { id, actualizadoEn: leidoEn, eliminadoEn: null },
        data: UsuarioPrismaMapper.toUsuarioPersistence(entity),
      });
      if (count !== 1) throw new UsuarioModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }

    const perfil = UsuarioPrismaMapper.toPerfilPersistence(entity);
    await this.db.perfilUsuario.upsert({
      where: { usuarioId: id },
      create: { usuarioId: id, ...perfil },
      update: perfil,
    });

    await this.db.usuarioSucursal.deleteMany({
      where: {
        usuarioId: id,
        sucursalId: { notIn: p.asignaciones.map((a) => a.sucursalId) },
      },
    });
    for (const a of p.asignaciones) {
      await this.db.usuarioSucursal.upsert({
        where: {
          usuarioId_sucursalId: { usuarioId: id, sucursalId: a.sucursalId },
        },
        create: { usuarioId: id, ...a },
        update: {
          rolId: a.rolId,
          asignadoPorId: a.asignadoPorId,
          asignadoEn: a.asignadoEn,
        },
      });
    }

    return (await this.findById(id))!;
  }

  async guardarIngreso(entity: UsuarioEntity): Promise<void> {
    const p = entity.toPrimitives();
    await this.db.usuario.update({
      where: { id: entity.id! },
      data: {
        ultimoLoginEn: p.ultimoLoginEn,
        contrasenaHash: p.contrasenaHash,
      },
    });
  }

  contarActivos(): Promise<number> {
    return this.db.usuario.count({
      where: { activo: true, eliminadoEn: null },
    });
  }

  async esAdministradorActivo(usuarioId: number): Promise<boolean> {
    const n = await this.db.usuarioSucursal.count({
      where: {
        usuarioId,
        usuario: { activo: true, eliminadoEn: null },
        ...ES_ADMINISTRADOR,
      },
    });
    return n > 0;
  }

  async incluyeAdministrador(
    asignaciones: AsignacionPedida[],
  ): Promise<boolean> {
    const sistema = await this.db.rol.findMany({
      where: {
        id: { in: asignaciones.map((a) => a.rolId) },
        esSistema: true,
        activo: true,
      },
      select: { id: true },
    });
    const roles = new Set(sistema.map((r) => r.id));
    const sucursales = asignaciones
      .filter((a) => roles.has(a.rolId))
      .map((a) => a.sucursalId);
    if (sucursales.length === 0) return false;

    return (
      (await this.db.sucursal.count({
        where: { id: { in: sucursales }, activa: true },
      })) > 0
    );
  }

  async contarOtrosAdministradores(excluirUsuarioId: number): Promise<number> {
    return this.db.usuario.count({
      where: {
        id: { not: excluirUsuarioId },
        activo: true,
        eliminadoEn: null,
        sucursales: { some: ES_ADMINISTRADOR },
      },
    });
  }

  async asignacionesInvalidas(asignaciones: AsignacionPedida[]) {
    const sucursalIds = [...new Set(asignaciones.map((a) => a.sucursalId))];
    const rolIds = [...new Set(asignaciones.map((a) => a.rolId))];

    const [sucursales, roles] = await Promise.all([
      this.db.sucursal.findMany({
        where: { id: { in: sucursalIds }, activa: true },
        select: { id: true },
      }),
      this.db.rol.findMany({
        where: { id: { in: rolIds }, activo: true },
        select: { id: true },
      }),
    ]);

    const sucursalesOk = new Set(sucursales.map((s) => s.id));
    const rolesOk = new Set(roles.map((r) => r.id));

    return {
      sucursales: sucursalIds.filter((id) => !sucursalesOk.has(id)),
      roles: rolIds.filter((id) => !rolesOk.has(id)),
    };
  }
}
