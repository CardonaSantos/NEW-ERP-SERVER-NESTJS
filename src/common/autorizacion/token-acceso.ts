/** Vida del access token (diseño de auth: 15 min). */
export const ACCESO_TTL_SEGUNDOS = 15 * 60;

/** Métodos de autenticación de la sesión (claim `amr`). */
export type MetodoAcceso =
  | 'CONTRASENA'
  | 'PIN'
  | 'TOTP'
  | 'CODIGO_RECUPERACION';

/**
 * Claims del access token. Sin nombre, correo ni permisos: la cadena de
 * guards lee el estado real de la BD en cada petición.
 */
export type ClaimsAcceso = {
  /** Usuario. */
  sub: number;

  /** Sesión (SesionUsuario.id): revocarla corta el acceso. */
  sid: string;

  /** Sucursal activa al firmar. Informativo: el guard usa la de la BD. */
  suc: number | null;

  amr: MetodoAcceso[];

  /** Segundos epoch del último ingreso de credenciales. */
  auth_time: number;

  /** versionPermisos al firmar: si cambió, la UI vuelve a pedir /auth/me. */
  pv: number;
};

const MIN_BYTES_SECRETO = 32;

/** El servidor no arranca sin un JWT_SECRETO de al menos 32 bytes. */
export function leerSecretoJwt(entorno = process.env): string {
  const secreto = entorno.JWT_SECRETO ?? '';

  if (Buffer.byteLength(secreto, 'utf8') < MIN_BYTES_SECRETO) {
    throw new Error(
      `JWT_SECRETO debe tener al menos ${MIN_BYTES_SECRETO} bytes.`,
    );
  }

  return secreto;
}

/** Valida la forma de un payload ya verificado (firma y `exp`). */
export function leerClaims(
  payload: unknown,
): { usuarioId: number; sesionId: string } | null {
  if (!payload || typeof payload !== 'object') return null;

  const p = payload as Record<string, unknown>;

  // jsonwebtoken solo revisa `exp` si existe: un token sin él no vence.
  if (typeof p.exp !== 'number') return null;

  const usuarioId = Number(p.sub);
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) return null;

  if (typeof p.sid !== 'string' || p.sid.length === 0) return null;

  return { usuarioId, sesionId: p.sid };
}
