import { Inject, Injectable } from '@nestjs/common';

import { MarcaNoEncontradaError } from '../../domain/errors/marca.errors';
import { MarcaDetalle } from '../queries/marca.read-model';
import { MARCA_QUERY, MarcaQueryPort } from '../queries/marca-query.port';

@Injectable()
export class ObtenerMarcaUseCase {
  constructor(
    @Inject(MARCA_QUERY) private readonly consultas: MarcaQueryPort,
  ) {}

  async execute(input: { marcaId: number }): Promise<MarcaDetalle> {
    const detalle = await this.consultas.findDetail(input.marcaId);
    if (!detalle) throw new MarcaNoEncontradaError();
    return detalle;
  }
}
