import { ProveedorContactoEntity } from '../entities/proveedor-contacto.entity';

export const PROVEEDOR_CONTACTO_REPOSITORY = Symbol(
  'PROVEEDOR_CONTACTO_REPOSITORY',
);

export interface ProveedorContactoRepositoryPort {
  /** Hace que la lista de contactos de el proveedor quede igual a `items`. */
  existePadre(proveedorId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el proveedor; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(
    proveedorId: number,
    items: ProveedorContactoEntity[],
  ): Promise<void>;
}
