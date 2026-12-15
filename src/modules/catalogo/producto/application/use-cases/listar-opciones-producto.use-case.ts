import { Inject, Injectable } from '@nestjs/common';

import { ProductoOpcion, VarianteOpcion } from '../queries/producto.read-model';
import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';

export type ListarOpcionesVarianteInput = {
  search?: string;
  soloVendibles?: boolean;
  soloComprables?: boolean;
};

/** Datos para los selects de producto y el buscador de variantes. */
@Injectable()
export class ListarOpcionesProductoUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
  ) {}

  productos(input: { search?: string }): Promise<ProductoOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }

  variantes(input: ListarOpcionesVarianteInput): Promise<VarianteOpcion[]> {
    return this.consultas.findVarianteOpciones(
      input.search ?? null,
      input.soloVendibles ?? null,
      input.soloComprables ?? null,
    );
  }
}
