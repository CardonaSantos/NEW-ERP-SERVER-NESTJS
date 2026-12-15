import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import { CategoriaDetalle, CategoriaFiltros } from './categoria.read-model';

export const CATEGORIA_QUERY = Symbol('CATEGORIA_QUERY');

export interface CategoriaQueryPort {
  findMany(
    filtros: CategoriaFiltros,
  ): Promise<ResultadoPaginado<CategoriaDetalle>>;

  findDetail(id: number): Promise<CategoriaDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
