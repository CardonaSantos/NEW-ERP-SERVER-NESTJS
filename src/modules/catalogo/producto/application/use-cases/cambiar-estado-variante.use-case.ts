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

import { VarianteNoEncontradaError } from '../../domain/errors/producto-variante.errors';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';

export type CambiarEstadoVarianteInput = {
  actor: ActorAuditoria;
  productoId: number;
  varianteId: number;
  activa: boolean;
};

export type CambiarEstadoVarianteResult = { cambio: boolean };

/** Activa o desactiva. La predeterminada siempre queda activa. */
@Injectable()
export class CambiarEstadoVarianteUseCase {
  constructor(
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly repositorio: ProductoVarianteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoVarianteInput,
  ): Promise<CambiarEstadoVarianteResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.varianteId);
      if (!existente || existente.productoId !== input.productoId) {
        throw new VarianteNoEncontradaError();
      }

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activa
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activa ? 'VARIANTE_ACTIVADA' : 'VARIANTE_DESACTIVADA',
          entidad: 'ProductoVariante',
          entidadId: input.varianteId,
        });
      }
      return { cambio };
    });
  }
}
