import {
  ModuloConPermisos,
  RolDetalle,
  RolListadoItem,
} from '../../application/queries/rol.read-model';
import {
  ModuloPermisosResponseDto,
  RolListadoResponseDto,
  RolResponseDto,
} from '../dto/rol-response.dto';

export class RolPresenter {
  static item(r: RolListadoItem): RolListadoResponseDto {
    return {
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      esSistema: r.esSistema,
      permisos: r.permisos,
      usuarios: r.usuarios,
    };
  }

  static detalle(r: RolDetalle): RolResponseDto {
    return {
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      plantillaClave: r.plantillaClave,
      esSistema: r.esSistema,
      permisos: [...r.permisos],
      usuarios: r.usuarios,
      creadoEn: r.creadoEn.toISOString(),
      actualizadoEn: r.actualizadoEn.toISOString(),
    };
  }

  static modulo(m: ModuloConPermisos): ModuloPermisosResponseDto {
    return {
      clave: m.clave,
      nombre: m.nombre,
      permisos: m.permisos.map((p) => ({
        clave: p.clave,
        recurso: p.recurso,
        accion: p.accion,
        descripcion: p.descripcion,
        porSucursal: p.porSucursal,
        requiereAutorizacion: p.requiereAutorizacion,
      })),
    };
  }
}
