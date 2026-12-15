import { Inject, Injectable } from '@nestjs/common';

import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarProductoDisponiblesUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
