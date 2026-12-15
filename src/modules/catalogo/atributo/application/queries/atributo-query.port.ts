import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  AtributoDetalle,
  AtributoFiltros,
  AtributoResumen,
} from './atributo.read-model';

export const ATRIBUTO_QUERY = Symbol('ATRIBUTO_QUERY');

export interface AtributoQueryPort {
  findMany(
    filtros: AtributoFiltros,
  ): Promise<ResultadoPaginado<AtributoResumen>>;

  findDetail(id: number): Promise<AtributoDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
