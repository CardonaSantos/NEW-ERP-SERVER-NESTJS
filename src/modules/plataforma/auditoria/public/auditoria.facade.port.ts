export const AUDITORIA = Symbol('AUDITORIA');

/** Quién hizo el cambio y desde dónde (lo arma el controlador). */
export type ActorAuditoria = {
  usuarioId: number;
  ip: string | null;
  userAgent: string | null;
};

/**
 * Un campo que cambió, ya como texto para la bitácora. Nunca hashes,
 * contraseñas ni PIN: esos cambios se registran solo con la acción.
 */
export type CambioAuditado = {
  campo: string;
  anterior: string | null;
  nuevo: string | null;
};

export type RegistrarAuditoriaInput = {
  actor: ActorAuditoria;
  /** USUARIO_CREADO, ROL_PERMISOS_CAMBIADOS, SUCURSAL_DESACTIVADA… */
  accion: string;
  /** Usuario, Rol, Sucursal, Empresa… */
  entidad: string;
  entidadId: string | number;
  sucursalId?: number | null;
  cambios?: CambioAuditado[];
};

/**
 * Bitácora de seguridad (solo inserción). Se llama dentro de la unidad de
 * trabajo del caso de uso: si la operación falla, no queda el registro.
 */
export interface AuditoriaFacadePort {
  registrar(input: RegistrarAuditoriaInput): Promise<void>;
}

/** Compara dos valores y devuelve el cambio, o nada si son iguales. */
export function cambio(
  campo: string,
  anterior: unknown,
  nuevo: unknown,
): CambioAuditado[] {
  const a =
    anterior === null || anterior === undefined ? null : String(anterior);
  const n = nuevo === null || nuevo === undefined ? null : String(nuevo);

  return a === n ? [] : [{ campo, anterior: a, nuevo: n }];
}
