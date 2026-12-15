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

import { GrupoClienteEntity } from '../../domain/entities/grupo-cliente.entity';
import {
  GRUPO_CLIENTE_REPOSITORY,
  GrupoClienteRepositoryPort,
} from '../../domain/ports/grupo-cliente-repository.port';
import { CrearGrupoClienteProps } from '../../domain/props/grupo-cliente.props';

export type CrearGrupoClienteInput = CrearGrupoClienteProps & {
  actor: ActorAuditoria;
};

export type CrearGrupoClienteResult = { grupoClienteId: number };

@Injectable()
export class CrearGrupoClienteUseCase {
  constructor(
    @Inject(GRUPO_CLIENTE_REPOSITORY)
    private readonly repositorio: GrupoClienteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearGrupoClienteInput): Promise<CrearGrupoClienteResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = GrupoClienteEntity.create({ ...datos }, this.reloj.ahora());
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'GRUPO_CLIENTE_CREADO',
        entidad: 'GrupoCliente',
        entidadId: creada.id!,
      });

      return { grupoClienteId: creada.id! };
    });
  }
}
