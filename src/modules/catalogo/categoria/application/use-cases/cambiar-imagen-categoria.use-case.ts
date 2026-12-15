import { Inject, Injectable } from '@nestjs/common';

import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import {
  CategoriaInvalidaError,
  CategoriaNoEncontradaError,
} from '../../domain/errors/categoria.errors';
import {
  CATEGORIA_REPOSITORY,
  CategoriaRepositoryPort,
} from '../../domain/ports/categoria-repository.port';

export type CambiarImagenCategoriaInput = {
  actor: ActorAuditoria;
  categoriaId: number;
  /** null quita la imagen. */
  archivoId: string | null;
};

@Injectable()
export class CambiarImagenCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categorias: CategoriaRepositoryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  async execute(input: CambiarImagenCategoriaInput): Promise<void> {
    const anterior = await this.unidad.ejecutar(async () => {
      const actual = await this.categorias.imagenArchivoIdDe(input.categoriaId);
      if (
        actual === null &&
        !(await this.categorias.findById(input.categoriaId))
      ) {
        throw new CategoriaNoEncontradaError();
      }
      if (input.archivoId) {
        const [archivo] = await this.archivos.describir([input.archivoId]);
        if (!archivo?.esImagen) {
          throw new CategoriaInvalidaError(
            'El archivo no existe o no es una imagen.',
          );
        }
      }
      await this.categorias.fijarImagen(input.categoriaId, input.archivoId);
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CATEGORIA_IMAGEN_CAMBIADA',
        entidad: 'Categoria',
        entidadId: input.categoriaId,
      });
      return actual;
    });

    if (anterior && anterior !== input.archivoId) {
      await this.archivos.eliminarSiHuerfano(anterior, input.actor);
    }
  }
}
