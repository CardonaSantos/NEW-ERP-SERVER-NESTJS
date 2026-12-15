import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenEtiqueta } from '../../domain/enums/orden-etiqueta.enum';
import { EtiquetaDetalle } from '../queries/etiqueta.read-model';
import {
  ETIQUETA_QUERY,
  EtiquetaQueryPort,
} from '../queries/etiqueta-query.port';

export type ListarEtiquetaInput = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: OrdenEtiqueta;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_QUERY) private readonly consultas: EtiquetaQueryPort,
  ) {}

  execute(
    input: ListarEtiquetaInput,
  ): Promise<ResultadoPaginado<EtiquetaDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      sortBy: input.sortBy ?? OrdenEtiqueta.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
