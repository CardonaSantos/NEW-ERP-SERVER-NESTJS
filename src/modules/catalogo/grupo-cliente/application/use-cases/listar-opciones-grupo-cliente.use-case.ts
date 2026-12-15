import { Inject, Injectable } from '@nestjs/common';

import { GrupoClienteOpcion } from '../queries/grupo-cliente.read-model';
import {
  GRUPO_CLIENTE_QUERY,
  GrupoClienteQueryPort,
} from '../queries/grupo-cliente-query.port';

/** Datos para el select de grupo-cliente. */
@Injectable()
export class ListarOpcionesGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_QUERY)
    private readonly consultas: GrupoClienteQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<GrupoClienteOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
