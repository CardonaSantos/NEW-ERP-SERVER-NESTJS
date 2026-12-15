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

import { UnidadNoEncontradaError } from '../../domain/errors/unidad.errors';
import {
  UNIDAD_REPOSITORY,
  UnidadRepositoryPort,
} from '../../domain/ports/unidad-repository.port';
import { ActualizarUnidadProps } from '../../domain/props/unidad.props';

export type ActualizarUnidadInput = ActualizarUnidadProps & {
  actor: ActorAuditoria;
  unidadId: number;
};

export type ActualizarUnidadResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarUnidadUseCase {
  constructor(
    @Inject(UNIDAD_REPOSITORY)
    private readonly repositorio: UnidadRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarUnidadInput): Promise<ActualizarUnidadResult> {
    const { actor, unidadId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(unidadId);
      if (!existente) throw new UnidadNoEncontradaError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'UNIDAD_EDITADA',
        entidad: 'Unidad',
        entidadId: unidadId,
        cambios: camposCambiados.flatMap((campo) =>
          cambio(
            campo,
            antes[campo as keyof typeof antes],
            despues[campo as keyof typeof despues],
          ),
        ),
      });

      return { camposCambiados };
    });
  }
}
