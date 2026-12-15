export const PRODUCTO = Symbol('PRODUCTO');

export interface ProductoFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
