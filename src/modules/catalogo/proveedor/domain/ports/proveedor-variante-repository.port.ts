import { VarianteDelProveedor } from '../policies/proveedor-variante-coleccion.policy';

export const PROVEEDOR_VARIANTE_REPOSITORY = Symbol(
  'PROVEEDOR_VARIANTE_REPOSITORY',
);

export interface ProveedorVarianteRepositoryPort {
  /**
   * Deja exactamente las variantes recibidas.
   * INVALIDO si una variante no existe; CONFLICTO si otra variante ya tiene
   * a otro proveedor como principal.
   */
  reemplazar(proveedorId: number, items: VarianteDelProveedor[]): Promise<void>;
}
