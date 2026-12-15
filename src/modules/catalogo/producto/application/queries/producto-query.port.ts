import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  ProductoDetalle,
  ProductoFiltros,
  ProductoResumen,
} from './producto.read-model';

export const PRODUCTO_QUERY = Symbol('PRODUCTO_QUERY');

export interface ProductoQueryPort {
  findMany(
    filtros: ProductoFiltros,
  ): Promise<ResultadoPaginado<ProductoResumen>>;

  findDetail(id: number): Promise<ProductoDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
