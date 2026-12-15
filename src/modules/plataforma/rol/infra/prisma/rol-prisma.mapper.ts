import { Rol } from '@prisma/client';

import { RolEntity } from '../../domain/entities/rol.entity';

export type RolConPermisos = Rol & {
  permisos: { permiso: { clave: string } }[];
};

export class RolPrismaMapper {
  static toDomain(r: RolConPermisos): RolEntity {
    return RolEntity.hydrate({
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      plantillaClave: r.plantillaClave,
      esSistema: r.esSistema,
      activo: r.activo,
      permisos: r.permisos.map((p) => p.permiso.clave),
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toPersistence(entity: RolEntity) {
    const p = entity.toPrimitives();
    return {
      nombre: p.nombre,
      descripcion: p.descripcion,
      plantillaClave: p.plantillaClave,
      esSistema: p.esSistema,
      activo: p.activo,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
