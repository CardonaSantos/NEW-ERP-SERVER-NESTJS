import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import { porId } from '../../../archivo-vista';
import { ProductoNoEncontradoError } from '../../domain/errors/producto.errors';
import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';
import { ProductoDetalleVista } from '../queries/producto-vista';

@Injectable()
export class ObtenerProductoUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(input: { productoId: number }): Promise<ProductoDetalleVista> {
    const detalle = await this.consultas.findDetail(input.productoId);
    if (!detalle) throw new ProductoNoEncontradoError();
    const vistas = porId(
      await this.archivos.describir(detalle.imagenes.map((i) => i.archivoId)),
    );
    const imagenes = detalle.imagenes.map((i) => ({
      ...i,
      archivo: vistas.get(i.archivoId) ?? null,
    }));
    return {
      ...detalle,
      imagenes,
      imagenPrincipal:
        vistas.get(detalle.imagenPrincipalArchivoId ?? '') ?? null,
    };
  }
}
