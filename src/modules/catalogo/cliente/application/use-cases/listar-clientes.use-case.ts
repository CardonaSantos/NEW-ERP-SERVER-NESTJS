import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';
import { ClienteResumen } from '../queries/cliente.read-model';
import { CLIENTE_QUERY, ClienteQueryPort } from '../queries/cliente-query.port';

export type ListarClienteInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  grupoClienteId?: number;
  tipoPersona?: TipoPersona;
  esAgenteRetenedor?: boolean;
  sortBy?: OrdenCliente;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarClienteUseCase {
  constructor(
    @Inject(CLIENTE_QUERY) private readonly consultas: ClienteQueryPort,
  ) {}

  execute(
    input: ListarClienteInput,
  ): Promise<ResultadoPaginado<ClienteResumen>> {
    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      grupoClienteId: input.grupoClienteId ?? null,
      tipoPersona: input.tipoPersona ?? null,
      esAgenteRetenedor: input.esAgenteRetenedor ?? null,
      sortBy: input.sortBy ?? OrdenCliente.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
  }
}
