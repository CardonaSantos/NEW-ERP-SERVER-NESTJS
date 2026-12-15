import { Inject, Injectable } from '@nestjs/common';

import { UnidadOpcion } from '../queries/unidad.read-model';
import { UNIDAD_QUERY, UnidadQueryPort } from '../queries/unidad-query.port';

/** Datos para el select de unidad. */
@Injectable()
export class ListarOpcionesUnidadUseCase {
  constructor(
    @Inject(UNIDAD_QUERY) private readonly consultas: UnidadQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<UnidadOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
