import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  CategoriaDetalle,
  CategoriaFiltros,
  CategoriaPlana,
} from './categoria.read-model';

export const CATEGORIA_QUERY = Symbol('CATEGORIA_QUERY');

export interface CategoriaQueryPort {
  findMany(
    filtros: CategoriaFiltros,
  ): Promise<ResultadoPaginado<CategoriaDetalle>>;

  /** Todas las categorías (o solo las activas), sin paginar. */
  findTodas(soloActivas: boolean): Promise<CategoriaPlana[]>;

  findDetail(id: number): Promise<CategoriaDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
