import { Inject, Injectable } from '@nestjs/common';

import {
  PROVEEDOR_QUERY,
  ProveedorQueryPort,
} from '../queries/proveedor-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarProveedorDisponiblesUseCase {
  constructor(
    @Inject(PROVEEDOR_QUERY) private readonly consultas: ProveedorQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
