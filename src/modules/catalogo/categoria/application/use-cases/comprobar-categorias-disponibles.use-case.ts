import { Inject, Injectable } from '@nestjs/common';

import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarCategoriaDisponiblesUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
