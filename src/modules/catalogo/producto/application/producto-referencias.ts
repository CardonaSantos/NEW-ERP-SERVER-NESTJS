import { CategoriaFacadePort } from '../../categoria/public/categoria.facade.port';
import { MarcaFacadePort } from '../../marca/public/marca.facade.port';
import { UnidadFacadePort } from '../../unidad/public/unidad.facade.port';
import {
  ProductoCategoriaNoDisponibleError,
  ProductoMarcaNoDisponibleError,
  ProductoUnidadNoDisponibleError,
} from '../domain/errors/producto.errors';

export type ReferenciasProducto = {
  categoriaId?: number | null;
  marcaId?: number | null;
  unidadBaseId?: number | null;
};

/** La categoría, la marca y la unidad que se indican existen y están activas. */
export async function validarReferencias(
  refs: ReferenciasProducto,
  categorias: CategoriaFacadePort,
  marcas: MarcaFacadePort,
  unidades: UnidadFacadePort,
): Promise<void> {
  if (
    refs.categoriaId != null &&
    !(await categorias.estanDisponibles([refs.categoriaId]))
  ) {
    throw new ProductoCategoriaNoDisponibleError();
  }
  if (
    refs.marcaId != null &&
    !(await marcas.estanDisponibles([refs.marcaId]))
  ) {
    throw new ProductoMarcaNoDisponibleError();
  }
  if (
    refs.unidadBaseId != null &&
    !(await unidades.estanDisponibles([refs.unidadBaseId]))
  ) {
    throw new ProductoUnidadNoDisponibleError();
  }
}
