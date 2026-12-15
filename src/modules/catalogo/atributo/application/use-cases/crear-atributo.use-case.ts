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

import { AtributoEntity } from '../../domain/entities/atributo.entity';
import {
  ATRIBUTO_REPOSITORY,
  AtributoRepositoryPort,
} from '../../domain/ports/atributo-repository.port';
import { CrearAtributoProps } from '../../domain/props/atributo.props';

export type CrearAtributoInput = CrearAtributoProps & { actor: ActorAuditoria };

export type CrearAtributoResult = { atributoId: number };

@Injectable()
export class CrearAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_REPOSITORY)
    private readonly repositorio: AtributoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearAtributoInput): Promise<CrearAtributoResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = AtributoEntity.create({ ...datos }, this.reloj.ahora());
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'ATRIBUTO_CREADO',
        entidad: 'Atributo',
        entidadId: creada.id!,
      });

      return { atributoId: creada.id! };
    });
  }
}
