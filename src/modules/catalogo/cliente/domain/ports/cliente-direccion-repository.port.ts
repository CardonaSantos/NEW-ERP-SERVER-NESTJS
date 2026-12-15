import { ClienteDireccionEntity } from '../entities/cliente-direccion.entity';

export const CLIENTE_DIRECCION_REPOSITORY = Symbol(
  'CLIENTE_DIRECCION_REPOSITORY',
);

export interface ClienteDireccionRepositoryPort {
  /** Hace que la lista de direcciones de el cliente quede igual a `items`. */
  existePadre(clienteId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el cliente; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(
    clienteId: number,
    items: ClienteDireccionEntity[],
  ): Promise<void>;
}
