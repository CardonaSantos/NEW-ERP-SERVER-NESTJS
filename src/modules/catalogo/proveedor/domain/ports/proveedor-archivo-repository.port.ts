import { ProveedorArchivoItem } from '../policies/proveedor-archivo.policy';

export const PROVEEDOR_ARCHIVO_REPOSITORY = Symbol(
  'PROVEEDOR_ARCHIVO_REPOSITORY',
);

export interface ProveedorArchivoRepositoryPort {
  existePadre(proveedorId: number): Promise<boolean>;

  /** Archivos que hoy tiene el proveedor. */
  archivoIds(proveedorId: number): Promise<string[]>;

  /** Deja exactamente `items`; INVALIDO si un archivo ya está en otro registro. */
  reemplazar(proveedorId: number, items: ProveedorArchivoItem[]): Promise<void>;
}
