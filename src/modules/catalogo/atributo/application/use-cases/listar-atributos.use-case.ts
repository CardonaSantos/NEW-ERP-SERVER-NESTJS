import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenAtributo } from '../../domain/enums/orden-atributo.enum';
import { AtributoDetalle } from '../queries/atributo.read-model';
import {
  ATRIBUTO_QUERY,
  AtributoQueryPort,
} from '../queries/atributo-query.port';

export type ListarAtributoInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  sortBy?: OrdenAtributo;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_QUERY) private readonly consultas: AtributoQueryPort,
  ) {}

  execute(
    input: ListarAtributoInput,
  ): Promise<ResultadoPaginado<AtributoDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      sortBy: input.sortBy ?? OrdenAtributo.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
