import { ResultadoPaginado } from 'src/common/hexagonal/paginacion';

import {
  UsuarioDetalle,
  UsuarioFiltros,
  UsuarioListadoItem,
} from './usuario.read-model';

export const USUARIO_QUERY = Symbol('USUARIO_QUERY');

export interface UsuarioQueryPort {
  findMany(
    filtros: UsuarioFiltros,
  ): Promise<ResultadoPaginado<UsuarioListadoItem>>;

  findDetail(id: number): Promise<UsuarioDetalle | null>;
}
