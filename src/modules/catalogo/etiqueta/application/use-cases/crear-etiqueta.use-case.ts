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

import { EtiquetaEntity } from '../../domain/entities/etiqueta.entity';
import {
  ETIQUETA_REPOSITORY,
  EtiquetaRepositoryPort,
} from '../../domain/ports/etiqueta-repository.port';
import { CrearEtiquetaProps } from '../../domain/props/etiqueta.props';

export type CrearEtiquetaInput = CrearEtiquetaProps & { actor: ActorAuditoria };

export type CrearEtiquetaResult = { etiquetaId: number };

@Injectable()
export class CrearEtiquetaUseCase {
  constructor(
    @Inject(ETIQUETA_REPOSITORY)
    private readonly repositorio: EtiquetaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearEtiquetaInput): Promise<CrearEtiquetaResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = EtiquetaEntity.create({ ...datos }, this.reloj.ahora());
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'ETIQUETA_CREADA',
        entidad: 'Etiqueta',
        entidadId: creada.id!,
      });

      return { etiquetaId: creada.id! };
    });
  }
}
