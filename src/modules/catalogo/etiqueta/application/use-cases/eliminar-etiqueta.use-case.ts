import { Inject, Injectable } from '@nestjs/common';

import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import {
  EtiquetaNoEncontradaError,
  EtiquetaEnUsoError,
} from '../../domain/errors/etiqueta.errors';
import {
  ETIQUETA_REPOSITORY,
  EtiquetaRepositoryPort,
} from '../../domain/ports/etiqueta-repository.port';

export type EliminarEtiquetaInput = {
  actor: ActorAuditoria;
  etiquetaId: number;
};

/** Solo se elimina la etiqueta que ningún producto usa. */
@Injectable()
export class EliminarEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_REPOSITORY)
    private readonly repositorio: EtiquetaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: EliminarEtiquetaInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.etiquetaId);
      if (!existente) throw new EtiquetaNoEncontradaError();
      if ((await this.repositorio.contarUsos(input.etiquetaId)) > 0) {
        throw new EtiquetaEnUsoError();
      }

      await this.repositorio.eliminar(input.etiquetaId);
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ETIQUETA_ELIMINADA',
        entidad: 'Etiqueta',
        entidadId: input.etiquetaId,
      });
    });
  }
}
