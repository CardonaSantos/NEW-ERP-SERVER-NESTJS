import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import { ProveedorDetalle, ProveedorFiltros } from './proveedor.read-model';

export const PROVEEDOR_QUERY = Symbol('PROVEEDOR_QUERY');

export interface ProveedorQueryPort {
  findMany(
    filtros: ProveedorFiltros,
  ): Promise<ResultadoPaginado<ProveedorDetalle>>;

  findDetail(id: number): Promise<ProveedorDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
