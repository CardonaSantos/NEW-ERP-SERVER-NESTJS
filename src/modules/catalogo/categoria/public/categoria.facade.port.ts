export const CATEGORIA = Symbol('CATEGORIA');

export interface CategoriaFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
