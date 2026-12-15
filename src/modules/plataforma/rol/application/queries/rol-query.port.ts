import {
  ModuloConPermisos,
  RolDetalle,
  RolListadoItem,
} from './rol.read-model';

export const ROL_QUERY = Symbol('ROL_QUERY');

export interface RolQueryPort {
  /** Todos los roles: son pocos y la pantalla los muestra completos. */
  findAll(): Promise<RolListadoItem[]>;

  findDetail(id: number): Promise<RolDetalle | null>;

  /** Permisos vigentes de los módulos activos ahora. */
  catalogoPermisos(ahora: Date): Promise<ModuloConPermisos[]>;
}
