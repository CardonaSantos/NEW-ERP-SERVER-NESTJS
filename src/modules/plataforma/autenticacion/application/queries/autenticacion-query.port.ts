import {
  CuentaSesion,
  MiContexto,
  SesionListadoItem,
  SucursalAsignada,
} from './autenticacion.read-model';

export const AUTENTICACION_QUERY = Symbol('AUTENTICACION_QUERY');

/** Lecturas de cuentas, sucursales y empresa que necesita el auth. */
export interface AutenticacionQueryPort {
  cuenta(usuarioId: number): Promise<CuentaSesion | null>;

  /** Solo sucursales activas. */
  sucursalesAsignadas(usuarioId: number): Promise<SucursalAsignada[]>;

  versionPermisos(): Promise<number>;

  miContexto(usuarioId: number, ahora: Date): Promise<MiContexto | null>;

  /** Sesiones sin revocar ni vencer, la más reciente primero. */
  sesionesVigentes(
    usuarioId: number,
    ahora: Date,
  ): Promise<SesionListadoItem[]>;
}
