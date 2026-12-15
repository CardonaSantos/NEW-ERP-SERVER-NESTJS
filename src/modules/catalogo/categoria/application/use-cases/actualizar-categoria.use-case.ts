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

import { validarPadre } from '../validar-padre';
import { CategoriaNoEncontradaError } from '../../domain/errors/categoria.errors';
import {
  CATEGORIA_REPOSITORY,
  CategoriaRepositoryPort,
} from '../../domain/ports/categoria-repository.port';
import { ActualizarCategoriaProps } from '../../domain/props/categoria.props';

export type ActualizarCategoriaInput = ActualizarCategoriaProps & {
  actor: ActorAuditoria;
  categoriaId: number;
};

export type ActualizarCategoriaResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly repositorio: CategoriaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarCategoriaInput): Promise<ActualizarCategoriaResult> {
    const { actor, categoriaId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(categoriaId);
      if (!existente) throw new CategoriaNoEncontradaError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };
      if (camposCambiados.includes('padreId')) {
        await validarPadre(this.repositorio, existente.padreId, categoriaId);
      }

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'CATEGORIA_EDITADA',
        entidad: 'Categoria',
        entidadId: categoriaId,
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
