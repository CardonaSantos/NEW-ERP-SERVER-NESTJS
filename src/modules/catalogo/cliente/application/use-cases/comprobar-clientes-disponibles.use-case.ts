import { Inject, Injectable } from '@nestjs/common';

import { CLIENTE_QUERY, ClienteQueryPort } from '../queries/cliente-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarClienteDisponiblesUseCase {
  constructor(
    @Inject(CLIENTE_QUERY) private readonly consultas: ClienteQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
