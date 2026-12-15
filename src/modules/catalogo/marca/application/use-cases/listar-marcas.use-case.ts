import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenMarca } from '../../domain/enums/orden-marca.enum';
import { MarcaDetalle } from '../queries/marca.read-model';
import { MARCA_QUERY, MarcaQueryPort } from '../queries/marca-query.port';

export type ListarMarcaInput = {
  page?: number;
  limit?: number;
  search?: string;
  activa?: boolean;
  sortBy?: OrdenMarca;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarMarcaUseCase {
  constructor(
    @Inject(MARCA_QUERY) private readonly consultas: MarcaQueryPort,
  ) {}

  execute(input: ListarMarcaInput): Promise<ResultadoPaginado<MarcaDetalle>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activa: input.activa ?? null,
      sortBy: input.sortBy ?? OrdenMarca.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
