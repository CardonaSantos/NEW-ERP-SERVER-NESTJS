import { EstadoCuenta } from '../props/sesion.props';

export type MotivoSesionInvalida =
  | 'SESION_REVOCADA'
  | 'SESION_EXPIRADA_ABSOLUTA'
  | 'SESION_EXPIRADA_INACTIVIDAD'
  | 'USUARIO_INACTIVO'
  | 'CONTRASENA_CAMBIADA';

/**
 * Por qué una sesión ya no vale, o null si vale. La usan la cadena de guards
 * en cada petición y el refresh: una sola regla para los dos.
 *
 * Una sesión autenticada antes del último cambio de contraseña deja de valer
 * (restablecimiento por el admin o cambio propio desde otra sesión).
 */
export function motivoSesionInvalida(
  sesion: {
    revocadaEn: Date | null;
    expiraInactividadEn: Date;
    expiraAbsolutaEn: Date;
    autenticadaEn: Date;
  },
  cuenta: EstadoCuenta,
  ahora: Date,
): MotivoSesionInvalida | null {
  if (sesion.revocadaEn) return 'SESION_REVOCADA';
  if (sesion.expiraAbsolutaEn <= ahora) return 'SESION_EXPIRADA_ABSOLUTA';
  if (sesion.expiraInactividadEn <= ahora) return 'SESION_EXPIRADA_INACTIVIDAD';
  if (!cuenta.activo || cuenta.eliminado) return 'USUARIO_INACTIVO';
  if (
    cuenta.contrasenaActualizadaEn &&
    sesion.autenticadaEn < cuenta.contrasenaActualizadaEn
  ) {
    return 'CONTRASENA_CAMBIADA';
  }
  return null;
}

/**
 * Sucursal con la que arranca la sesión: la única que tenga, o la
 * predeterminada de su perfil si sigue asignada. Si no, que elija.
 */
export function sucursalInicial(
  asignadas: number[],
  predeterminada: number | null,
): number | null {
  if (asignadas.length === 1) return asignadas[0];
  if (predeterminada !== null && asignadas.includes(predeterminada)) {
    return predeterminada;
  }
  return null;
}
