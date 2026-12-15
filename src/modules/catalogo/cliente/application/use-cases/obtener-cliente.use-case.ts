import { Inject, Injectable } from '@nestjs/common';

import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { ClienteDetalle } from '../queries/cliente.read-model';
import { CLIENTE_QUERY, ClienteQueryPort } from '../queries/cliente-query.port';

@Injectable()
export class ObtenerClienteUseCase {
  constructor(
    @Inject(CLIENTE_QUERY) private readonly consultas: ClienteQueryPort,
  ) {}

  async execute(input: { clienteId: number }): Promise<ClienteDetalle> {
    const detalle = await this.consultas.findDetail(input.clienteId);
    if (!detalle) throw new ClienteNoEncontradoError();
    return detalle;
  }
}
