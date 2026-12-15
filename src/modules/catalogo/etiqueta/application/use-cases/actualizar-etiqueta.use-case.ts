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

import { EtiquetaNoEncontradaError } from '../../domain/errors/etiqueta.errors';
import {
  ETIQUETA_REPOSITORY,
  EtiquetaRepositoryPort,
} from '../../domain/ports/etiqueta-repository.port';
import { ActualizarEtiquetaProps } from '../../domain/props/etiqueta.props';

export type ActualizarEtiquetaInput = ActualizarEtiquetaProps & {
  actor: ActorAuditoria;
  etiquetaId: number;
};

export type ActualizarEtiquetaResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_REPOSITORY)
    private readonly repositorio: EtiquetaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarEtiquetaInput): Promise<ActualizarEtiquetaResult> {
    const { actor, etiquetaId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(etiquetaId);
      if (!existente) throw new EtiquetaNoEncontradaError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'ETIQUETA_EDITADA',
        entidad: 'Etiqueta',
        entidadId: etiquetaId,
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
