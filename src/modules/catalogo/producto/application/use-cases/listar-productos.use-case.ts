import { Inject, Injectable } from '@nestjs/common';

import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';
import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import { porId } from '../../../archivo-vista';
import { ProductoResumenVista } from '../queries/producto-vista';
import {
  PRODUCTO_QUERY,
  ProductoQueryPort,
} from '../queries/producto-query.port';

export type ListarProductoInput = {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
  categoriaId?: number;
  marcaId?: number;
  tipo?: TipoProducto;
  sortBy?: OrdenProducto;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarProductoUseCase {
  constructor(
    @Inject(PRODUCTO_QUERY) private readonly consultas: ProductoQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(
    input: ListarProductoInput,
  ): Promise<ResultadoPaginado<ProductoResumenVista>> {
    const pagina = await this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activo: input.activo ?? null,
      categoriaId: input.categoriaId ?? null,
      marcaId: input.marcaId ?? null,
      tipo: input.tipo ?? null,
      sortBy: input.sortBy ?? OrdenProducto.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
    const vistas = porId(
      await this.archivos.describir(
        pagina.items.flatMap((p) =>
          p.imagenPrincipalArchivoId ? [p.imagenPrincipalArchivoId] : [],
        ),
      ),
    );
    return {
      ...pagina,
      items: pagina.items.map((p) => ({
        ...p,
        imagenPrincipal: vistas.get(p.imagenPrincipalArchivoId ?? '') ?? null,
      })),
    };
  }
}
