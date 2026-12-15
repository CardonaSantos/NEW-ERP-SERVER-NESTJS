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

import { AtributoNoEncontradoError } from '../../domain/errors/atributo.errors';
import {
  ATRIBUTO_REPOSITORY,
  AtributoRepositoryPort,
} from '../../domain/ports/atributo-repository.port';

export type CambiarEstadoAtributoInput = {
  actor: ActorAuditoria;
  atributoId: number;
  activo: boolean;
};

export type CambiarEstadoAtributoResult = {
  atributoId: number;
  activo: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a el atributo. */
@Injectable()
export class CambiarEstadoAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_REPOSITORY)
    private readonly repositorio: AtributoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoAtributoInput,
  ): Promise<CambiarEstadoAtributoResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.atributoId);
      if (!existente) throw new AtributoNoEncontradoError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activo
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo ? 'ATRIBUTO_ACTIVADO' : 'ATRIBUTO_DESACTIVADO',
          entidad: 'Atributo',
          entidadId: input.atributoId,
        });
      }

      return { atributoId: input.atributoId, activo: input.activo, cambio };
    });
  }
}
