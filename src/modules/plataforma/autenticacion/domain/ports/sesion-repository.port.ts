import { SesionEntity } from '../entities/sesion.entity';
import { MotivoRevocacion } from '../enums/motivo-revocacion.enum';

export const SESION_REPOSITORY = Symbol('SESION_REPOSITORY');

/** Refresh token tal como está en la BD (solo su hash). */
export type RefreshGuardado = {
  id: number;
  expiraEn: Date;
  usadoEn: Date | null;
  revocadoEn: Date | null;
};

export interface SesionRepositoryPort {
  /** Crea la sesión con su primer refresh token. */
  create(
    sesion: SesionEntity,
    refresh: { hash: string; expiraEn: Date },
  ): Promise<SesionEntity>;

  findById(id: string): Promise<SesionEntity | null>;

  findPorRefresh(
    hash: string,
  ): Promise<{ sesion: SesionEntity; refresh: RefreshGuardado } | null>;

  /**
   * Canje atómico: marca el refresh como usado solo si nadie lo usó antes y
   * crea el que lo reemplaza. false si otra petición ganó el canje.
   */
  rotarRefresh(
    refreshId: number,
    sesion: SesionEntity,
    nuevo: { hash: string; expiraEn: Date },
    ahora: Date,
  ): Promise<boolean>;

  /** Guarda sucursal activa, actividad, autenticación y revocación. */
  update(sesion: SesionEntity): Promise<void>;

  /** Revoca sesiones y sus refresh tokens. @returns cuántas revocó. */
  revocar(
    ids: string[],
    motivo: MotivoRevocacion,
    ahora: Date,
  ): Promise<number>;

  /** Ids de las sesiones sin revocar del usuario. */
  idsSinRevocar(usuarioId: number, exceptoId?: string): Promise<string[]>;
}
