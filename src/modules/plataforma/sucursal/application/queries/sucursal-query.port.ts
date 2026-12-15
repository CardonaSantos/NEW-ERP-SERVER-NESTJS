import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  DepartamentoConMunicipios,
  SucursalDetalle,
  SucursalFiltros,
  SucursalListadoItem,
} from './sucursal.read-model';

export const SUCURSAL_QUERY = Symbol('SUCURSAL_QUERY');

export interface SucursalQueryPort {
  findMany(
    filtros: SucursalFiltros,
  ): Promise<ResultadoPaginado<SucursalListadoItem>>;

  findDetail(id: number): Promise<SucursalDetalle | null>;

  /** Los 22 departamentos con sus municipios, para los selectores. */
  geografia(): Promise<DepartamentoConMunicipios[]>;
}
