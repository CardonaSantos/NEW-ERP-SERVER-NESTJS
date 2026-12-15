import { PermisoEfectivo } from './habilidad';

export const FUENTE_AUTORIZACION = Symbol('FUENTE_AUTORIZACION');

/** Lo que la cadena sabe de la sesión de la petición, leído de la BD. */
export type SesionAutorizada = {
  usuarioId: number;

  sesionId: string;

  /** null si la sesión no tiene una, o si ya no está asignada o activa. */
  sucursalActivaId: number | null;

  debeCambiarContrasena: boolean;

  versionPermisos: number;

  licenciaSuspendida: boolean;
};

/**
 * Datos que necesita la cadena de guards. Lo implementa el submódulo
 * `plataforma/autenticacion`, dueño de las sesiones; la cadena no conoce
 * Prisma.
 */
export interface FuenteAutorizacionPort {
  /** null si no existe, se revocó, venció o el usuario ya no puede entrar. */
  sesionVigente(
    sesionId: string,
    usuarioId: number,
    ahora: Date,
  ): Promise<SesionAutorizada | null>;

  /** Permisos de los roles del usuario en sus sucursales activas. */
  permisosEfectivos(usuarioId: number, ahora: Date): Promise<PermisoEfectivo[]>;

  /** Claves de los módulos activos ahora (los base siempre). */
  modulosActivos(ahora: Date): Promise<string[]>;
}
