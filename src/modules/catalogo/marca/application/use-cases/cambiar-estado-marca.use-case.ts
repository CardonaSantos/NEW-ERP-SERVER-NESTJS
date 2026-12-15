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

import { MarcaNoEncontradaError } from '../../domain/errors/marca.errors';
import {
  MARCA_REPOSITORY,
  MarcaRepositoryPort,
} from '../../domain/ports/marca-repository.port';

export type CambiarEstadoMarcaInput = {
  actor: ActorAuditoria;
  marcaId: number;
  activa: boolean;
};

export type CambiarEstadoMarcaResult = {
  marcaId: number;
  activa: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a la marca. */
@Injectable()
export class CambiarEstadoMarcaUseCase {
  constructor(
    @Inject(MARCA_REPOSITORY) private readonly repositorio: MarcaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CambiarEstadoMarcaInput): Promise<CambiarEstadoMarcaResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.marcaId);
      if (!existente) throw new MarcaNoEncontradaError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activa
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activa ? 'MARCA_ACTIVADA' : 'MARCA_DESACTIVADA',
          entidad: 'Marca',
          entidadId: input.marcaId,
        });
      }

      return { marcaId: input.marcaId, activa: input.activa, cambio };
    });
  }
}
