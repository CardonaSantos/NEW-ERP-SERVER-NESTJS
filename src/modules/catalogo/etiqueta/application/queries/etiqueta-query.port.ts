import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import { EtiquetaDetalle, EtiquetaFiltros } from './etiqueta.read-model';

export const ETIQUETA_QUERY = Symbol('ETIQUETA_QUERY');

export interface EtiquetaQueryPort {
  findMany(
    filtros: EtiquetaFiltros,
  ): Promise<ResultadoPaginado<EtiquetaDetalle>>;

  findDetail(id: number): Promise<EtiquetaDetalle | null>;

  /** Cuántos de los ids existen. */
  contarDisponibles(ids: number[]): Promise<number>;
}
