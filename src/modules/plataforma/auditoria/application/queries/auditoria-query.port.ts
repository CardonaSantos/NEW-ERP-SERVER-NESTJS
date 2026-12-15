import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  AuditoriaFiltros,
  AuditoriaListadoItem,
} from './auditoria-listado.read-model';

export const AUDITORIA_QUERY = Symbol('AUDITORIA_QUERY');

export interface AuditoriaQueryPort {
  findMany(
    filtros: AuditoriaFiltros,
  ): Promise<ResultadoPaginado<AuditoriaListadoItem>>;
}
