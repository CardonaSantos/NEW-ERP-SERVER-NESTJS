import { ClienteArchivoItem } from '../policies/cliente-archivo.policy';

export const CLIENTE_ARCHIVO_REPOSITORY = Symbol('CLIENTE_ARCHIVO_REPOSITORY');

export interface ClienteArchivoRepositoryPort {
  existePadre(clienteId: number): Promise<boolean>;

  /** Archivos que hoy tiene el cliente. */
  archivoIds(clienteId: number): Promise<string[]>;

  /** Deja exactamente `items`; INVALIDO si un archivo ya está en otro registro. */
  reemplazar(clienteId: number, items: ClienteArchivoItem[]): Promise<void>;
}
