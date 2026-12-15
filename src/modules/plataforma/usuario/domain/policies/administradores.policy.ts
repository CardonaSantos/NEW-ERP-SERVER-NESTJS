import {
  AccionSobreSiMismoError,
  SinAdministradorError,
} from '../errors/usuario.errors';

/**
 * "No dejar la empresa sin administrador": un usuario que hoy es
 * administrador activo (rol de sistema en una sucursal activa) no puede
 * dejar de serlo si no queda otro.
 */
export function asegurarQuedaAdministrador(
  eraAdministrador: boolean,
  sigueSiendolo: boolean,
  otrosAdministradoresActivos: number,
): void {
  if (eraAdministrador && !sigueSiendolo && otrosAdministradoresActivos === 0) {
    throw new SinAdministradorError();
  }
}

/** Nadie se desactiva ni se quita sus propias sucursales. */
export function asegurarNoEsSiMismo(
  actorId: number,
  usuarioId: number,
  mensaje: string,
): void {
  if (actorId === usuarioId) throw new AccionSobreSiMismoError(mensaje);
}
