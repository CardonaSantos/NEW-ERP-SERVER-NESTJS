import { Inject, Injectable } from '@nestjs/common';

import { AtributoNoEncontradoError } from '../../domain/errors/atributo.errors';
import { AtributoDetalle } from '../queries/atributo.read-model';
import {
  ATRIBUTO_QUERY,
  AtributoQueryPort,
} from '../queries/atributo-query.port';

@Injectable()
export class ObtenerAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_QUERY) private readonly consultas: AtributoQueryPort,
  ) {}

  async execute(input: { atributoId: number }): Promise<AtributoDetalle> {
    const detalle = await this.consultas.findDetail(input.atributoId);
    if (!detalle) throw new AtributoNoEncontradoError();
    return detalle;
  }
}
