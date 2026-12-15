import { Inject, Injectable } from '@nestjs/common';

import { MARCA_QUERY, MarcaQueryPort } from '../queries/marca-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarMarcaDisponiblesUseCase {
  constructor(
    @Inject(MARCA_QUERY) private readonly consultas: MarcaQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
