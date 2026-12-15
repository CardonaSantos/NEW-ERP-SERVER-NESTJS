import { Inject, Injectable } from '@nestjs/common';

import { EtiquetaOpcion } from '../queries/etiqueta.read-model';
import {
  ETIQUETA_QUERY,
  EtiquetaQueryPort,
} from '../queries/etiqueta-query.port';

/** Datos para el select de etiqueta. */
@Injectable()
export class ListarOpcionesEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_QUERY) private readonly consultas: EtiquetaQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<EtiquetaOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
