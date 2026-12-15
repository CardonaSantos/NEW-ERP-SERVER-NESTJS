import { Inject, Injectable } from '@nestjs/common';

import { UNIDAD_QUERY, UnidadQueryPort } from '../queries/unidad-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarUnidadDisponiblesUseCase {
  constructor(
    @Inject(UNIDAD_QUERY) private readonly consultas: UnidadQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
