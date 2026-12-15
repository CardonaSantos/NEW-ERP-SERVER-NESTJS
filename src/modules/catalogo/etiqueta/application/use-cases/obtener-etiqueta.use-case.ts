import { Inject, Injectable } from '@nestjs/common';

import { EtiquetaNoEncontradaError } from '../../domain/errors/etiqueta.errors';
import { EtiquetaDetalle } from '../queries/etiqueta.read-model';
import {
  ETIQUETA_QUERY,
  EtiquetaQueryPort,
} from '../queries/etiqueta-query.port';

@Injectable()
export class ObtenerEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_QUERY) private readonly consultas: EtiquetaQueryPort,
  ) {}

  async execute(input: { etiquetaId: number }): Promise<EtiquetaDetalle> {
    const detalle = await this.consultas.findDetail(input.etiquetaId);
    if (!detalle) throw new EtiquetaNoEncontradaError();
    return detalle;
  }
}
