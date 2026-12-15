import { Inject, Injectable } from '@nestjs/common';

import { UnidadNoEncontradaError } from '../../domain/errors/unidad.errors';
import { UnidadDetalle } from '../queries/unidad.read-model';
import { UNIDAD_QUERY, UnidadQueryPort } from '../queries/unidad-query.port';

@Injectable()
export class ObtenerUnidadUseCase {
  constructor(
    @Inject(UNIDAD_QUERY) private readonly consultas: UnidadQueryPort,
  ) {}

  async execute(input: { unidadId: number }): Promise<UnidadDetalle> {
    const detalle = await this.consultas.findDetail(input.unidadId);
    if (!detalle) throw new UnidadNoEncontradaError();
    return detalle;
  }
}
