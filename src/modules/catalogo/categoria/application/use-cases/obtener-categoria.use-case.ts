import { Inject, Injectable } from '@nestjs/common';

import { CategoriaNoEncontradaError } from '../../domain/errors/categoria.errors';
import { CategoriaDetalle } from '../queries/categoria.read-model';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

@Injectable()
export class ObtenerCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
  ) {}

  async execute(input: { categoriaId: number }): Promise<CategoriaDetalle> {
    const detalle = await this.consultas.findDetail(input.categoriaId);
    if (!detalle) throw new CategoriaNoEncontradaError();
    return detalle;
  }
}
