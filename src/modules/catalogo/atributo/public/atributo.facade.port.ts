export const ATRIBUTO = Symbol('ATRIBUTO');

export interface AtributoFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
