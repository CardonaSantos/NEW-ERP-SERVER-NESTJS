import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenUnidad } from '../../domain/enums/orden-unidad.enum';
import { UnidadDetalle } from '../queries/unidad.read-model';
import { UNIDAD_QUERY, UnidadQueryPort } from '../queries/unidad-query.port';

export type ListarUnidadInput = {
  page?: number;
  limit?: number;
  search?: string;
  activa?: boolean;
  sortBy?: OrdenUnidad;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarUnidadUseCase {
  constructor(
    @Inject(UNIDAD_QUERY) private readonly consultas: UnidadQueryPort,
  ) {}

  execute(input: ListarUnidadInput): Promise<ResultadoPaginado<UnidadDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activa: input.activa ?? null,
      sortBy: input.sortBy ?? OrdenUnidad.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
