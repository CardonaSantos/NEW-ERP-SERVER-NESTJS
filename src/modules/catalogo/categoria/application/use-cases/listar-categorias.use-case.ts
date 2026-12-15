import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';
import { CategoriaDetalle } from '../queries/categoria.read-model';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

export type ListarCategoriaInput = {
  page?: number;
  limit?: number;
  search?: string;
  activa?: boolean;
  padreId?: number;
  raiz?: boolean;
  sortBy?: OrdenCategoria;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
  ) {}

  execute(
    input: ListarCategoriaInput,
  ): Promise<ResultadoPaginado<CategoriaDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activa: input.activa ?? null,
      padreId: input.padreId ?? null,
      soloRaiz: input.raiz ?? false,
      sortBy: input.sortBy ?? OrdenCategoria.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
