import { Inject, Injectable } from '@nestjs/common';

import { ClienteOpcion } from '../queries/cliente.read-model';
import { CLIENTE_QUERY, ClienteQueryPort } from '../queries/cliente-query.port';

/** Clientes activos para el select de una venta o un crédito. */
@Injectable()
export class ListarOpcionesClienteUseCase {
  constructor(
    @Inject(CLIENTE_QUERY) private readonly consultas: ClienteQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<ClienteOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
