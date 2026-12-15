import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenSucursal } from '../../domain/enums/orden-sucursal.enum';
import { SucursalListadoItem } from '../queries/sucursal.read-model';
import {
  SUCURSAL_QUERY,
  SucursalQueryPort,
} from '../queries/sucursal-query.port';

export type ListarSucursalesInput = {
  page?: number;
  limit?: number;
  search?: string;
  activa?: boolean;
  sortBy?: OrdenSucursal;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarSucursalesUseCase {
  constructor(
    @Inject(SUCURSAL_QUERY) private readonly consultas: SucursalQueryPort,
  ) {}

  execute(
    input: ListarSucursalesInput,
  ): Promise<ResultadoPaginado<SucursalListadoItem>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activa: input.activa ?? null,
      sortBy: input.sortBy ?? OrdenSucursal.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
