import { Inject, Injectable } from '@nestjs/common';

import {
  GRUPO_CLIENTE_QUERY,
  GrupoClienteQueryPort,
} from '../queries/grupo-cliente-query.port';

/** true si todos los ids existen y están activos. Sin ids, true. */
@Injectable()
export class ComprobarGrupoClienteDisponiblesUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_QUERY)
    private readonly consultas: GrupoClienteQueryPort,
  ) {}

  async execute(input: { ids: number[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (await this.consultas.contarDisponibles(unicos)) === unicos.length;
  }
}
