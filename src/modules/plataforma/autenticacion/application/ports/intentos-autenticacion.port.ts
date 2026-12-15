export const INTENTOS_AUTENTICACION = Symbol('INTENTOS_AUTENTICACION');

export type IntentoAutenticacion = {
  tipo: 'LOGIN' | 'REFRESH';
  exitoso: boolean;
  motivo: string | null;
  usuarioId: number | null;
  /** SHA-256 del correo intentado; nunca el correo en claro. */
  correoHash: string | null;
  sucursalId: number | null;
  ip: string | null;
  userAgent: string | null;
  creadoEn: Date;
};

/** Bitácora de intentos (login, refresh). Nunca hace fallar la operación. */
export interface IntentosAutenticacionPort {
  registrar(intento: IntentoAutenticacion): Promise<void>;
}
