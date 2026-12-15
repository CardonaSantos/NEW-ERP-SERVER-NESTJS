import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { limitesDeFiltroDeFechas } from 'src/common/reloj/limites-de-filtro';

import { FiltroAuditoriaInvalidoError } from '../../domain/errors/auditoria.errors';
import { AuditoriaListadoItem } from '../queries/auditoria-listado.read-model';
import {
  AUDITORIA_QUERY,
  AuditoriaQueryPort,
} from '../queries/auditoria-query.port';

export type ListarAuditoriaInput = {
  page?: number;
  limit?: number;
  /** YYYY-MM-DD: días completos en America/Guatemala. */
  desde?: string;
  hasta?: string;
  sucursalId?: number;
  actorUsuarioId?: number;
  entidad?: string;
  entidadId?: string;
  accion?: string;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarAuditoriaUseCase {
  constructor(
    @Inject(AUDITORIA_QUERY) private readonly consultas: AuditoriaQueryPort,
  ) {}

  execute(
    input: ListarAuditoriaInput,
  ): Promise<ResultadoPaginado<AuditoriaListadoItem>> {
    const { desde, hasta } = limitesDeFiltroDeFechas(
      input.desde,
      input.hasta,
      (mensaje) => new FiltroAuditoriaInvalidoError(mensaje),
    );

    if (desde && hasta && desde > hasta) {
      throw new FiltroAuditoriaInvalidoError(
        'La fecha inicial no puede ser posterior a la final.',
      );
    }

    return this.consultas.findMany({
      ...normalizarPaginacion(input),
      desde,
      hasta,
      sucursalId: input.sucursalId ?? null,
      actorUsuarioId: input.actorUsuarioId ?? null,
      entidad: input.entidad ?? null,
      entidadId: input.entidadId ?? null,
      accion: input.accion ?? null,
      sortDir: input.sortDir ?? 'desc',
    });
  }
}
