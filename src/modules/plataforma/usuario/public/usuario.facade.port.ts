import type { ActorAuditoria } from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

export const USUARIO = Symbol('USUARIO');

export type AutenticarConContrasenaInput = {
  correo: string;
  contrasena: string;
};

/** Motivo de un rechazo, solo para la bitácora: al cliente siempre el mismo mensaje. */
export type MotivoRechazoIngreso =
  | 'CREDENCIALES_INVALIDAS'
  | 'USUARIO_INACTIVO'
  | 'SIN_CONTRASENA';

export type AutenticarConContrasenaResult =
  | { aceptado: true; usuarioId: number; debeCambiarContrasena: boolean }
  | { aceptado: false; motivo: MotivoRechazoIngreso; usuarioId: number | null };

export type CambiarMiContrasenaInput = {
  actor: ActorAuditoria;
  contrasenaActual: string;
  contrasenaNueva: string;
};

export type CambiarMiContrasenaResult = {
  /** Instante del cambio: la sesión que lo hizo se reautentica con él. */
  cambiadaEn: Date;
};

/** Lo que `autenticacion` necesita de las cuentas. */
export interface UsuarioFacadePort {
  /** Verifica correo y contraseña; si acepta, registra el ingreso. */
  autenticarConContrasena(
    input: AutenticarConContrasenaInput,
  ): Promise<AutenticarConContrasenaResult>;

  cambiarMiContrasena(
    input: CambiarMiContrasenaInput,
  ): Promise<CambiarMiContrasenaResult>;
}
