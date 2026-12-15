export const UNIDAD = Symbol('UNIDAD');

export interface UnidadFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
