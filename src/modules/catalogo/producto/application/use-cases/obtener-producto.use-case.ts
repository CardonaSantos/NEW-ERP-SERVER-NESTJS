import { Inject, Injectable } from '@nestjs/common';

import { ProductoNoEncontradoError } from '../../domain/errors/producto.errors';
import { ProductoDetalle } from '../queries/producto.read-model';
import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';

@Injectable()
export class ObtenerProductoUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
  ) {}

  async execute(input: { productoId: number }): Promise<ProductoDetalle> {
    const detalle = await this.consultas.findDetail(input.productoId);
    if (!detalle) throw new ProductoNoEncontradoError();
    return detalle;
  }
}
