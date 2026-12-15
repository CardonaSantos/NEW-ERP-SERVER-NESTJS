import { Inject, Injectable } from '@nestjs/common';

import { MarcaOpcion } from '../queries/marca.read-model';
import { MARCA_QUERY, MarcaQueryPort } from '../queries/marca-query.port';

/** Datos para el select de marca. */
@Injectable()
export class ListarOpcionesMarcaUseCase {
  constructor(
    @Inject(MARCA_QUERY) private readonly consultas: MarcaQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<MarcaOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
