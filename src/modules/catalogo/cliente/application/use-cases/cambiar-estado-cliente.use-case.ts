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

import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import {
  CLIENTE_REPOSITORY,
  ClienteRepositoryPort,
} from '../../domain/ports/cliente-repository.port';

export type CambiarEstadoClienteInput = {
  actor: ActorAuditoria;
  clienteId: number;
  activo: boolean;
};

export type CambiarEstadoClienteResult = {
  clienteId: number;
  activo: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a el cliente. */
@Injectable()
export class CambiarEstadoClienteUseCase {
  constructor(
    @Inject(CLIENTE_REPOSITORY)
    private readonly repositorio: ClienteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoClienteInput,
  ): Promise<CambiarEstadoClienteResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.clienteId);
      if (!existente) throw new ClienteNoEncontradoError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activo
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo ? 'CLIENTE_ACTIVADO' : 'CLIENTE_DESACTIVADO',
          entidad: 'Cliente',
          entidadId: input.clienteId,
        });
      }

      return { clienteId: input.clienteId, activo: input.activo, cambio };
    });
  }
}
