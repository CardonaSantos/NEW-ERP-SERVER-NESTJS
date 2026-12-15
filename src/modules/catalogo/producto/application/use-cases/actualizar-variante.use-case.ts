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
  cambio,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { VarianteNoEncontradaError } from '../../domain/errors/producto-variante.errors';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';
import { ActualizarVarianteProps } from '../../domain/props/producto-variante.props';

export type ActualizarVarianteInput = ActualizarVarianteProps & {
  actor: ActorAuditoria;
  productoId: number;
  varianteId: number;
};

export type ActualizarVarianteResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarVarianteUseCase {
  constructor(
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly repositorio: ProductoVarianteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarVarianteInput): Promise<ActualizarVarianteResult> {
    const { actor, productoId, varianteId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(varianteId);
      if (!existente || existente.productoId !== productoId) {
        throw new VarianteNoEncontradaError();
      }

      const leidaEn = existente.actualizadoEn;
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, leidaEn);
      await this.auditoria.registrar({
        actor,
        accion: 'VARIANTE_EDITADA',
        entidad: 'ProductoVariante',
        entidadId: varianteId,
        cambios: camposCambiados.flatMap((campo) =>
          cambio(campo, null, 'modificado'),
        ),
      });

      return { camposCambiados };
    });
  }
}
