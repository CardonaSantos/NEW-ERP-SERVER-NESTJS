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

import { GrupoClienteNoEncontradoError } from '../../domain/errors/grupo-cliente.errors';
import {
  GRUPO_CLIENTE_REPOSITORY,
  GrupoClienteRepositoryPort,
} from '../../domain/ports/grupo-cliente-repository.port';

export type CambiarEstadoGrupoClienteInput = {
  actor: ActorAuditoria;
  grupoClienteId: number;
  activo: boolean;
};

export type CambiarEstadoGrupoClienteResult = {
  grupoClienteId: number;
  activo: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a el grupo de clientes. */
@Injectable()
export class CambiarEstadoGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_REPOSITORY)
    private readonly repositorio: GrupoClienteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoGrupoClienteInput,
  ): Promise<CambiarEstadoGrupoClienteResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.grupoClienteId);
      if (!existente) throw new GrupoClienteNoEncontradoError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activo
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo
            ? 'GRUPO_CLIENTE_ACTIVADO'
            : 'GRUPO_CLIENTE_DESACTIVADO',
          entidad: 'GrupoCliente',
          entidadId: input.grupoClienteId,
        });
      }

      return {
        grupoClienteId: input.grupoClienteId,
        activo: input.activo,
        cambio,
      };
    });
  }
}
