import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import { MarcaDetalle, MarcaFiltros, MarcaOpcion } from './marca.read-model';

export const MARCA_QUERY = Symbol('MARCA_QUERY');

export interface MarcaQueryPort {
  findMany(filtros: MarcaFiltros): Promise<ResultadoPaginado<MarcaDetalle>>;

  /** Activos para un select, con búsqueda. */
  findOpciones(search: string | null): Promise<MarcaOpcion[]>;

  findDetail(id: number): Promise<MarcaDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
