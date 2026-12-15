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

import { validarPadre } from '../validar-padre';
import { CategoriaEntity } from '../../domain/entities/categoria.entity';
import {
  CATEGORIA_REPOSITORY,
  CategoriaRepositoryPort,
} from '../../domain/ports/categoria-repository.port';
import { CrearCategoriaProps } from '../../domain/props/categoria.props';

export type CrearCategoriaInput = CrearCategoriaProps & {
  actor: ActorAuditoria;
};

export type CrearCategoriaResult = { categoriaId: number };

@Injectable()
export class CrearCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly repositorio: CategoriaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearCategoriaInput): Promise<CrearCategoriaResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = CategoriaEntity.create({ ...datos }, this.reloj.ahora());
      await validarPadre(this.repositorio, nueva.padreId, null);
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'CATEGORIA_CREADA',
        entidad: 'Categoria',
        entidadId: creada.id!,
      });

      return { categoriaId: creada.id! };
    });
  }
}
