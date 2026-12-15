import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenProducto } from '../../domain/enums/orden-producto.enum';
import { ProductoDetalle } from '../queries/producto.read-model';
import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';

export type ListarProductoInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  sortBy?: OrdenProducto;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarProductoUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
  ) {}

  execute(
    input: ListarProductoInput,
  ): Promise<ResultadoPaginado<ProductoDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      sortBy: input.sortBy ?? OrdenProducto.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
