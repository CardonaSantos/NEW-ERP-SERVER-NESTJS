import { MetodoAutenticacion } from '../enums/metodo-autenticacion.enum';
import { PlataformaSesion } from '../enums/plataforma-sesion.enum';

/** Una sesión por login; es la familia de sus refresh tokens. */
export type SesionProps = {
  id: string | null;
  usuarioId: number;
  plataforma: PlataformaSesion;
  sucursalActivaId: number | null;
  instalacionId: string | null;
  metodos: MetodoAutenticacion[];
  /** Último ingreso de credenciales (claim auth_time). */
  autenticadaEn: Date;
  ip: string | null;
  userAgent: string | null;
  creadaEn: Date;
  ultimaActividadEn: Date;
  expiraInactividadEn: Date;
  expiraAbsolutaEn: Date;
  revocadaEn: Date | null;
  motivoRevocacion: string | null;
};

/** Lo que de la cuenta decide si una sesión sigue valiendo. */
export type EstadoCuenta = {
  activo: boolean;
  eliminado: boolean;
  /** Las sesiones autenticadas antes de este instante dejan de valer. */
  contrasenaActualizadaEn: Date | null;
};
