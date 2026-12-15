import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  ProveedorDetalle,
  ProveedorFiltros,
  ProveedorOpcion,
  ProveedorResumen,
} from './proveedor.read-model';

export const PROVEEDOR_QUERY = Symbol('PROVEEDOR_QUERY');

export interface ProveedorQueryPort {
  findMany(
    filtros: ProveedorFiltros,
  ): Promise<ResultadoPaginado<ProveedorResumen>>;

  /** Activos para un select, con búsqueda por razón social, NIT o nombre comercial. */
  findOpciones(search: string | null): Promise<ProveedorOpcion[]>;

  findDetail(id: number): Promise<ProveedorDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
