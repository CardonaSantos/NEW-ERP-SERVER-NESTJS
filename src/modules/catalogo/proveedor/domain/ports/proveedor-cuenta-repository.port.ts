import { ProveedorCuentaEntity } from '../entities/proveedor-cuenta.entity';

export const PROVEEDOR_CUENTA_REPOSITORY = Symbol(
  'PROVEEDOR_CUENTA_REPOSITORY',
);

export interface ProveedorCuentaRepositoryPort {
  /** Hace que la lista de cuentas de el proveedor quede igual a `items`. */
  existePadre(proveedorId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el proveedor; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(
    proveedorId: number,
    items: ProveedorCuentaEntity[],
  ): Promise<void>;
}
