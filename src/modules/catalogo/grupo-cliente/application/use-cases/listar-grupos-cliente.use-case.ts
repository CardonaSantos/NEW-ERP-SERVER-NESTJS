import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenGrupoCliente } from '../../domain/enums/orden-grupo-cliente.enum';
import { GrupoClienteDetalle } from '../queries/grupo-cliente.read-model';
import {
  GRUPO_CLIENTE_QUERY,
  GrupoClienteQueryPort,
} from '../queries/grupo-cliente-query.port';

export type ListarGrupoClienteInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  sortBy?: OrdenGrupoCliente;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_QUERY)
    private readonly consultas: GrupoClienteQueryPort,
  ) {}

  execute(
    input: ListarGrupoClienteInput,
  ): Promise<ResultadoPaginado<GrupoClienteDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      sortBy: input.sortBy ?? OrdenGrupoCliente.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
