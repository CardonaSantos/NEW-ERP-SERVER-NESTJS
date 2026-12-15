import {
  AsignacionDetalle,
  UsuarioDetalle,
  UsuarioListadoItem,
} from '../../application/queries/usuario.read-model';
import {
  AsignacionResponseDto,
  UsuarioListadoResponseDto,
  UsuarioResponseDto,
} from '../dto/usuario-response.dto';

const asignacion = (a: AsignacionDetalle): AsignacionResponseDto => ({
  sucursal: {
    id: a.sucursal.id,
    codigo: a.sucursal.codigo,
    nombre: a.sucursal.nombre,
    activa: a.sucursal.activa,
  },
  rol: { id: a.rol.id, nombre: a.rol.nombre },
});

export class UsuarioPresenter {
  static item(u: UsuarioListadoItem): UsuarioListadoResponseDto {
    return {
      id: u.id,
      correo: u.correo,
      nombre: u.nombre,
      puesto: u.puesto,
      activo: u.activo,
      debeCambiarContrasena: u.debeCambiarContrasena,
      ultimoLoginEn: u.ultimoLoginEn?.toISOString() ?? null,
      asignaciones: u.asignaciones.map(asignacion),
    };
  }

  static detalle(u: UsuarioDetalle): UsuarioResponseDto {
    return {
      ...UsuarioPresenter.item(u),
      nombres: u.nombres,
      apellidos: u.apellidos,
      telefono: u.telefono,
      desactivadoEn: u.desactivadoEn?.toISOString() ?? null,
      creadoEn: u.creadoEn.toISOString(),
      actualizadoEn: u.actualizadoEn.toISOString(),
    };
  }
}
