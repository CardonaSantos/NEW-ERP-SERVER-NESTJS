import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenUsuario } from '../../domain/enums/orden-usuario.enum';
import { USUARIO_QUERY, UsuarioQueryPort } from '../queries/usuario-query.port';
import { UsuarioListadoItem } from '../queries/usuario.read-model';

export type ListarUsuariosInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  sucursalId?: number;
  rolId?: number;
  sortBy?: OrdenUsuario;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarUsuariosUseCase {
  constructor(
    @Inject(USUARIO_QUERY) private readonly consultas: UsuarioQueryPort,
  ) {}

  execute(
    input: ListarUsuariosInput,
  ): Promise<ResultadoPaginado<UsuarioListadoItem>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      sucursalId: input.sucursalId ?? null,
      rolId: input.rolId ?? null,
      sortBy: input.sortBy ?? OrdenUsuario.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
