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

import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import {
  PROVEEDOR_REPOSITORY,
  ProveedorRepositoryPort,
} from '../../domain/ports/proveedor-repository.port';

export type CambiarEstadoProveedorInput = {
  actor: ActorAuditoria;
  proveedorId: number;
  activo: boolean;
};

export type CambiarEstadoProveedorResult = {
  proveedorId: number;
  activo: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a el proveedor. */
@Injectable()
export class CambiarEstadoProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly repositorio: ProveedorRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoProveedorInput,
  ): Promise<CambiarEstadoProveedorResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.proveedorId);
      if (!existente) throw new ProveedorNoEncontradoError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activo
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo ? 'PROVEEDOR_ACTIVADO' : 'PROVEEDOR_DESACTIVADO',
          entidad: 'Proveedor',
          entidadId: input.proveedorId,
        });
      }

      return { proveedorId: input.proveedorId, activo: input.activo, cambio };
    });
  }
}
