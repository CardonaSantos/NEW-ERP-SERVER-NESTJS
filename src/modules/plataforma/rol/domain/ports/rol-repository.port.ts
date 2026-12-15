import { RolEntity } from '../entities/rol.entity';

export const ROL_REPOSITORY = Symbol('ROL_REPOSITORY');

export interface RolRepositoryPort {
  findById(id: number): Promise<RolEntity | null>;

  /** CONFLICTO si el nombre ya existe. */
  create(entity: RolEntity): Promise<RolEntity>;

  /** Guarda datos y permisos; CONFLICTO si cambió después de `leidoEn`. */
  update(entity: RolEntity, leidoEn: Date): Promise<RolEntity>;

  delete(id: number): Promise<void>;

  tieneAsignaciones(id: number): Promise<boolean>;

  /**
   * De las claves pedidas, las que se pueden asignar: existen, no están
   * retiradas y su módulo está activo ahora.
   */
  permisosAsignables(claves: string[], ahora: Date): Promise<string[]>;

  /** Permisos vigentes de los módulos base: el rol de sistema no los pierde. */
  permisosBase(): Promise<string[]>;
}
