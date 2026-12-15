import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  AtributoDetalle,
  AtributoFiltros,
  AtributoOpcion,
  AtributoResumen,
} from './atributo.read-model';

export const ATRIBUTO_QUERY = Symbol('ATRIBUTO_QUERY');

export interface AtributoQueryPort {
  findMany(
    filtros: AtributoFiltros,
  ): Promise<ResultadoPaginado<AtributoResumen>>;

  /** Atributos activos con sus valores activos, para un select. */
  findOpciones(search: string | null): Promise<AtributoOpcion[]>;

  findDetail(id: number): Promise<AtributoDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
