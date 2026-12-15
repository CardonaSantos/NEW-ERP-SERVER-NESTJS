import { Inject, Injectable } from '@nestjs/common';

import {
  ATRIBUTO_QUERY,
  AtributoQueryPort,
} from '../queries/atributo-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarAtributoDisponiblesUseCase {
  constructor(
    @Inject(ATRIBUTO_QUERY) private readonly consultas: AtributoQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
