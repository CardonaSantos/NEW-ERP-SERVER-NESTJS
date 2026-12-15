import { Inject, Injectable } from '@nestjs/common';

import { AtributoOpcion } from '../queries/atributo.read-model';
import {
  ATRIBUTO_QUERY,
  AtributoQueryPort,
} from '../queries/atributo-query.port';

/** Atributos con sus valores para el select y la matriz de variantes. */
@Injectable()
export class ListarOpcionesAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_QUERY) private readonly consultas: AtributoQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<AtributoOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
