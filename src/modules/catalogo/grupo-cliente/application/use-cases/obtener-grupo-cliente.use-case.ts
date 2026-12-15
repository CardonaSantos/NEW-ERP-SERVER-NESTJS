import { Inject, Injectable } from '@nestjs/common';

import { GrupoClienteNoEncontradoError } from '../../domain/errors/grupo-cliente.errors';
import { GrupoClienteDetalle } from '../queries/grupo-cliente.read-model';
import {
  GRUPO_CLIENTE_QUERY,
  GrupoClienteQueryPort,
} from '../queries/grupo-cliente-query.port';

@Injectable()
export class ObtenerGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_QUERY)
    private readonly consultas: GrupoClienteQueryPort,
  ) {}

  async execute(input: {
    grupoClienteId: number;
  }): Promise<GrupoClienteDetalle> {
    const detalle = await this.consultas.findDetail(input.grupoClienteId);
    if (!detalle) throw new GrupoClienteNoEncontradoError();
    return detalle;
  }
}
