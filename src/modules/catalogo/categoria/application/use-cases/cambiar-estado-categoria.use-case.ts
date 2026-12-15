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

import {
  CategoriaConHijasActivasError,
  CategoriaNoEncontradaError,
  CategoriaPadreNoDisponibleError,
} from '../../domain/errors/categoria.errors';
import {
  CATEGORIA_REPOSITORY,
  CategoriaRepositoryPort,
} from '../../domain/ports/categoria-repository.port';

export type CambiarEstadoCategoriaInput = {
  actor: ActorAuditoria;
  categoriaId: number;
  activa: boolean;
};

export type CambiarEstadoCategoriaResult = {
  categoriaId: number;
  activa: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a la categoría. */
@Injectable()
export class CambiarEstadoCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly repositorio: CategoriaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoCategoriaInput,
  ): Promise<CambiarEstadoCategoriaResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.categoriaId);
      if (!existente) throw new CategoriaNoEncontradaError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();

      if (input.activa && existente.padreId !== null) {
        // Una hija no se reactiva bajo un padre inactivo.
        const padre = await this.repositorio.findById(existente.padreId);
        if (!padre?.activa) throw new CategoriaPadreNoDisponibleError();
      }
      if (
        !input.activa &&
        existente.activa &&
        (await this.repositorio.contarHijasActivas(input.categoriaId)) > 0
      ) {
        throw new CategoriaConHijasActivasError();
      }

      const cambio = input.activa
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activa ? 'CATEGORIA_ACTIVADA' : 'CATEGORIA_DESACTIVADA',
          entidad: 'Categoria',
          entidadId: input.categoriaId,
        });
      }

      return { categoriaId: input.categoriaId, activa: input.activa, cambio };
    });
  }
}
