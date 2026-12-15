import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  ProductoDetalle,
  ProductoFiltros,
  ProductoOpcion,
  ProductoResumen,
  VarianteOpcion,
} from './producto.read-model';

export const PRODUCTO_QUERY = Symbol('PRODUCTO_QUERY');

export interface ProductoQueryPort {
  findMany(
    filtros: ProductoFiltros,
  ): Promise<ResultadoPaginado<ProductoResumen>>;

  /** Productos activos para un select, con búsqueda por nombre o SKU. */
  findOpciones(search: string | null): Promise<ProductoOpcion[]>;

  /** Variantes activas de productos activos, con búsqueda por nombre, SKU o código. */
  findVarianteOpciones(
    search: string | null,
    soloVendibles: boolean | null,
    soloComprables: boolean | null,
  ): Promise<VarianteOpcion[]>;

  findDetail(id: number): Promise<ProductoDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
