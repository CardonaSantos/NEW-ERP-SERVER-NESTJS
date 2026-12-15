import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  UnidadDetalle,
  UnidadFiltros,
  UnidadOpcion,
} from './unidad.read-model';

export const UNIDAD_QUERY = Symbol('UNIDAD_QUERY');

export interface UnidadQueryPort {
  findMany(filtros: UnidadFiltros): Promise<ResultadoPaginado<UnidadDetalle>>;

  /** Activos para un select, con búsqueda. */
  findOpciones(search: string | null): Promise<UnidadOpcion[]>;

  findDetail(id: number): Promise<UnidadDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
