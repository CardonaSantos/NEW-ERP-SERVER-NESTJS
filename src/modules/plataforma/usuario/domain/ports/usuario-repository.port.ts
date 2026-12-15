import { UsuarioEntity } from '../entities/usuario.entity';
import { AsignacionPedida } from '../props/usuario.props';

export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

export interface UsuarioRepositoryPort {
  findById(id: number): Promise<UsuarioEntity | null>;

  findByCorreo(correo: string): Promise<UsuarioEntity | null>;

  /** CONFLICTO si el correo ya existe. */
  create(entity: UsuarioEntity): Promise<UsuarioEntity>;

  /**
   * Guarda usuario, perfil y asignaciones. CONFLICTO si cambió después de
   * `leidoEn`.
   */
  update(entity: UsuarioEntity, leidoEn: Date): Promise<UsuarioEntity>;

  /** Solo `ultimoLoginEn` y el hash recodificado: no compite con el admin. */
  guardarIngreso(entity: UsuarioEntity): Promise<void>;

  contarActivos(): Promise<number>;

  /** true si tiene el rol de sistema en alguna sucursal activa y está activo. */
  esAdministradorActivo(usuarioId: number): Promise<boolean>;

  /** true si alguna de las asignaciones es del rol de sistema en una sucursal activa. */
  incluyeAdministrador(asignaciones: AsignacionPedida[]): Promise<boolean>;

  /** Administradores activos distintos de `excluirUsuarioId`. */
  contarOtrosAdministradores(excluirUsuarioId: number): Promise<number>;

  /** Sucursales inexistentes o inactivas y roles inexistentes o inactivos. */
  asignacionesInvalidas(
    asignaciones: AsignacionPedida[],
  ): Promise<{ sucursales: number[]; roles: number[] }>;
}
