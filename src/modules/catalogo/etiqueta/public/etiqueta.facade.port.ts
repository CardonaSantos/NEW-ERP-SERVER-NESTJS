export const ETIQUETA = Symbol('ETIQUETA');

export interface EtiquetaFacadePort {
  /** true si todos los ids existen. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
