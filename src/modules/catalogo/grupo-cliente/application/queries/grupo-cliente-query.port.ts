import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  GrupoClienteDetalle,
  GrupoClienteFiltros,
  GrupoClienteOpcion,
} from './grupo-cliente.read-model';

export const GRUPO_CLIENTE_QUERY = Symbol('GRUPO_CLIENTE_QUERY');

export interface GrupoClienteQueryPort {
  findMany(
    filtros: GrupoClienteFiltros,
  ): Promise<ResultadoPaginado<GrupoClienteDetalle>>;

  /** Activos para un select, con búsqueda. */
  findOpciones(search: string | null): Promise<GrupoClienteOpcion[]>;

  findDetail(id: number): Promise<GrupoClienteDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
