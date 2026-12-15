export const PROVEEDOR = Symbol('PROVEEDOR');

export interface ProveedorFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
