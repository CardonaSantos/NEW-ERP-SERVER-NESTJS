import { Inject, Injectable } from '@nestjs/common';

import {
  ETIQUETA_QUERY,
  EtiquetaQueryPort,
} from '../queries/etiqueta-query.port';

/** true si todos los ids existen. Sin ids, true. */
@Injectable()
export class ComprobarEtiquetaDisponiblesUseCase {
  constructor(
    @Inject(ETIQUETA_QUERY) private readonly consultas: EtiquetaQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
