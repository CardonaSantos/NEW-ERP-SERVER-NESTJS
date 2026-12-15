import { ClienteContactoEntity } from '../entities/cliente-contacto.entity';

export const CLIENTE_CONTACTO_REPOSITORY = Symbol(
  'CLIENTE_CONTACTO_REPOSITORY',
);

export interface ClienteContactoRepositoryPort {
  /** Hace que la lista de contactos de el cliente quede igual a `items`. */
  existePadre(clienteId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el cliente; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(clienteId: number, items: ClienteContactoEntity[]): Promise<void>;
}
