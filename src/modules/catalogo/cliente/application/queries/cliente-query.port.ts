import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  ClienteDetalle,
  ClienteFiltros,
  ClienteResumen,
} from './cliente.read-model';

export const CLIENTE_QUERY = Symbol('CLIENTE_QUERY');

export interface ClienteQueryPort {
  findMany(filtros: ClienteFiltros): Promise<ResultadoPaginado<ClienteResumen>>;

  findDetail(id: number): Promise<ClienteDetalle | null>;

  /** Cuántos de los ids existen y están activos. */
  contarDisponibles(ids: number[]): Promise<number>;
}
