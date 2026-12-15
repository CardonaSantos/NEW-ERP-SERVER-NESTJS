import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { UnidadNoEncontradaError } from '../../domain/errors/unidad.errors';
import {
  UNIDAD_REPOSITORY,
  UnidadRepositoryPort,
} from '../../domain/ports/unidad-repository.port';

export type CambiarEstadoUnidadInput = {
  actor: ActorAuditoria;
  unidadId: number;
  activa: boolean;
};

export type CambiarEstadoUnidadResult = {
  unidadId: number;
  activa: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a la unidad de medida. */
@Injectable()
export class CambiarEstadoUnidadUseCase {
  constructor(
    @Inject(UNIDAD_REPOSITORY)
    private readonly repositorio: UnidadRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CambiarEstadoUnidadInput): Promise<CambiarEstadoUnidadResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.unidadId);
      if (!existente) throw new UnidadNoEncontradaError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activa
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activa ? 'UNIDAD_ACTIVADA' : 'UNIDAD_DESACTIVADA',
          entidad: 'Unidad',
          entidadId: input.unidadId,
        });
      }

      return { unidadId: input.unidadId, activa: input.activa, cambio };
    });
  }
}
