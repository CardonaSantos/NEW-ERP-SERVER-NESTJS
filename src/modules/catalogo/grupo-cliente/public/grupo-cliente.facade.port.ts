export const GRUPO_CLIENTE = Symbol('GRUPO_CLIENTE');

export interface GrupoClienteFacadePort {
  /** true si todos los ids existen y están activos. Sin ids, true. */
  estanDisponibles(ids: number[]): Promise<boolean>;
}
