export const CLIENTE = Symbol('CLIENTE');

export interface ClienteFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
