export const MARCA = Symbol('MARCA');

export interface MarcaFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
