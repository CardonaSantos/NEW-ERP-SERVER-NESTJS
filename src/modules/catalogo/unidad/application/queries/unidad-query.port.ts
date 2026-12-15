import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import { UnidadDetalle, UnidadFiltros } from './unidad.read-model';

export const UNIDAD_QUERY = Symbol('UNIDAD_QUERY');

export interface UnidadQueryPort {
  findMany(filtros: UnidadFiltros): Promise<ResultadoPaginado<UnidadDetalle>>;

  findDetail(id: number): Promise<UnidadDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
