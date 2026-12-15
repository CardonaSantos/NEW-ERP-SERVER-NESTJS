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

import { MarcaEntity } from '../../domain/entities/marca.entity';
import {
  MARCA_REPOSITORY,
  MarcaRepositoryPort,
} from '../../domain/ports/marca-repository.port';
import { CrearMarcaProps } from '../../domain/props/marca.props';

export type CrearMarcaInput = CrearMarcaProps & { actor: ActorAuditoria };

export type CrearMarcaResult = { marcaId: number };

@Injectable()
export class CrearMarcaUseCase {
  constructor(
    @Inject(MARCA_REPOSITORY) private readonly repositorio: MarcaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearMarcaInput): Promise<CrearMarcaResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = MarcaEntity.create({ ...datos }, this.reloj.ahora());
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'MARCA_CREADA',
        entidad: 'Marca',
        entidadId: creada.id!,
      });

      return { marcaId: creada.id! };
    });
  }
}
