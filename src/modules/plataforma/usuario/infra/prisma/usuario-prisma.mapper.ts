import { Prisma } from '@prisma/client';

import { UsuarioEntity } from '../../domain/entities/usuario.entity';

export const INCLUDE_USUARIO = {
  perfil: true,
  sucursales: {
    select: {
      sucursalId: true,
      rolId: true,
      asignadoPorId: true,
      asignadoEn: true,
    },
    orderBy: { sucursalId: 'asc' },
  },
} satisfies Prisma.UsuarioInclude;

export type UsuarioRegistro = Prisma.UsuarioGetPayload<{
  include: typeof INCLUDE_USUARIO;
}>;

export class UsuarioPrismaMapper {
  static toDomain(r: UsuarioRegistro): UsuarioEntity {
    return UsuarioEntity.hydrate({
      id: r.id,
      correo: r.correo,
      nombre: r.nombre,
      contrasenaHash: r.contrasenaHash,
      contrasenaActualizadaEn: r.contrasenaActualizadaEn,
      debeCambiarContrasena: r.debeCambiarContrasena,
      activo: r.activo,
      desactivadoEn: r.desactivadoEn,
      ultimoLoginEn: r.ultimoLoginEn,
      eliminadoEn: r.eliminadoEn,
      // Un usuario sin fila de perfil (anterior a la regla) toma su nombre.
      perfil: {
        nombres: r.perfil?.nombres ?? r.nombre,
        apellidos: r.perfil?.apellidos ?? null,
        telefono: r.perfil?.telefono ?? null,
        puesto: r.perfil?.puesto ?? null,
      },
      asignaciones: r.sucursales.map((s) => ({ ...s })),
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toUsuarioPersistence(entity: UsuarioEntity) {
    const p = entity.toPrimitives();
    return {
      correo: p.correo,
      nombre: p.nombre,
      contrasenaHash: p.contrasenaHash,
      contrasenaActualizadaEn: p.contrasenaActualizadaEn,
      debeCambiarContrasena: p.debeCambiarContrasena,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      ultimoLoginEn: p.ultimoLoginEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toPerfilPersistence(entity: UsuarioEntity) {
    const { perfil } = entity.toPrimitives();
    return {
      nombres: perfil.nombres,
      apellidos: perfil.apellidos,
      telefono: perfil.telefono,
      puesto: perfil.puesto,
    };
  }
}
