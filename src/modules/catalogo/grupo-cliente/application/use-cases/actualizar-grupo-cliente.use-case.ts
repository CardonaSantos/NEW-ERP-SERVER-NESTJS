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

import { GrupoClienteNoEncontradoError } from '../../domain/errors/grupo-cliente.errors';
import {
  GRUPO_CLIENTE_REPOSITORY,
  GrupoClienteRepositoryPort,
} from '../../domain/ports/grupo-cliente-repository.port';
import { ActualizarGrupoClienteProps } from '../../domain/props/grupo-cliente.props';

export type ActualizarGrupoClienteInput = ActualizarGrupoClienteProps & {
  actor: ActorAuditoria;
  grupoClienteId: number;
};

export type ActualizarGrupoClienteResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_REPOSITORY)
    private readonly repositorio: GrupoClienteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: ActualizarGrupoClienteInput,
  ): Promise<ActualizarGrupoClienteResult> {
    const { actor, grupoClienteId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(grupoClienteId);
      if (!existente) throw new GrupoClienteNoEncontradoError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'GRUPO_CLIENTE_EDITADO',
        entidad: 'GrupoCliente',
        entidadId: grupoClienteId,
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
