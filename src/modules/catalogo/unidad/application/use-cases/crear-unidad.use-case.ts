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

import { UnidadEntity } from '../../domain/entities/unidad.entity';
import {
  UNIDAD_REPOSITORY,
  UnidadRepositoryPort,
} from '../../domain/ports/unidad-repository.port';
import { CrearUnidadProps } from '../../domain/props/unidad.props';

export type CrearUnidadInput = CrearUnidadProps & { actor: ActorAuditoria };

export type CrearUnidadResult = { unidadId: number };

@Injectable()
export class CrearUnidadUseCase {
  constructor(
    @Inject(UNIDAD_REPOSITORY)
    private readonly repositorio: UnidadRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearUnidadInput): Promise<CrearUnidadResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = UnidadEntity.create({ ...datos }, this.reloj.ahora());
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'UNIDAD_CREADA',
        entidad: 'Unidad',
        entidadId: creada.id!,
      });

      return { unidadId: creada.id! };
    });
  }
}
