import { ClienteDocumentoEntity } from '../entities/cliente-documento.entity';

export const CLIENTE_DOCUMENTO_REPOSITORY = Symbol(
  'CLIENTE_DOCUMENTO_REPOSITORY',
);

export interface ClienteDocumentoRepositoryPort {
  /** Hace que la lista de documentos de el cliente quede igual a `items`. */
  existePadre(clienteId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el cliente; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(
    clienteId: number,
    items: ClienteDocumentoEntity[],
  ): Promise<void>;
}
