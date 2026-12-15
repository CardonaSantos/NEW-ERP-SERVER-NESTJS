import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';
import { ProveedorResumen } from '../queries/proveedor.read-model';
import {
  PROVEEDOR_QUERY,
  ProveedorQueryPort,
} from '../queries/proveedor-query.port';

export type ListarProveedorInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  esExtranjero?: boolean;
  afiliacionIvaCodigo?: string;
  sortBy?: OrdenProveedor;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_QUERY) private readonly consultas: ProveedorQueryPort,
  ) {}

  execute(
    input: ListarProveedorInput,
  ): Promise<ResultadoPaginado<ProveedorResumen>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      esExtranjero: input.esExtranjero ?? null,
      afiliacionIvaCodigo: input.afiliacionIvaCodigo ?? null,
      sortBy: input.sortBy ?? OrdenProveedor.RAZON_SOCIAL,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
