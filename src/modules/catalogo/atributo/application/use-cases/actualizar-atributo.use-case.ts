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

import { AtributoNoEncontradoError } from '../../domain/errors/atributo.errors';
import {
  ATRIBUTO_REPOSITORY,
  AtributoRepositoryPort,
} from '../../domain/ports/atributo-repository.port';
import { ActualizarAtributoProps } from '../../domain/props/atributo.props';

export type ActualizarAtributoInput = ActualizarAtributoProps & {
  actor: ActorAuditoria;
  atributoId: number;
};

export type ActualizarAtributoResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_REPOSITORY)
    private readonly repositorio: AtributoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarAtributoInput): Promise<ActualizarAtributoResult> {
    const { actor, atributoId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(atributoId);
      if (!existente) throw new AtributoNoEncontradoError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'ATRIBUTO_EDITADO',
        entidad: 'Atributo',
        entidadId: atributoId,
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
