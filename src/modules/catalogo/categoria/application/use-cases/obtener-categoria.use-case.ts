import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import { porId } from '../../../archivo-vista';
import { CategoriaNoEncontradaError } from '../../domain/errors/categoria.errors';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';
import { CategoriaVista } from '../queries/categoria-vista';

@Injectable()
export class ObtenerCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(input: { categoriaId: number }): Promise<CategoriaVista> {
    const detalle = await this.consultas.findDetail(input.categoriaId);
    if (!detalle) throw new CategoriaNoEncontradaError();
    const vistas = porId(
      await this.archivos.describir(
        detalle.imagenArchivoId ? [detalle.imagenArchivoId] : [],
      ),
    );
    return {
      ...detalle,
      imagen: vistas.get(detalle.imagenArchivoId ?? '') ?? null,
    };
  }
}
