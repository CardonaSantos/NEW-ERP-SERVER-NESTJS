import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';

export type CategoriaFiltros = Paginacion & {
  search: string | null;
  activa: boolean | null;
  /** Solo las hijas directas de esta categoría. */
  padreId: number | null;
  /** Solo las de primer nivel. */
  soloRaiz: boolean;
  sortBy: OrdenCategoria;
  sortDir: DireccionOrden;
};

export type CategoriaDetalle = {
  id: number;
  padreId: number | null;
  padre: { id: number; nombre: string } | null;
  totalHijas: number;
  totalProductos: number;
  imagenArchivoId: string | null;
  nombre: string;
  slug: string;
  descripcion: string | null;
  orden: number;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CategoriaNodo = {
  id: number;
  nombre: string;
  slug: string;
  orden: number;
  activa: boolean;
  hijas: CategoriaNodo[];
};

/** Una categoría con la llave de su padre, para armar el árbol. */
export type CategoriaPlana = Omit<CategoriaNodo, 'hijas'> & {
  padreId: number | null;
};

/** Un elemento de un select, con la ruta completa para distinguir homónimas. */
export type CategoriaOpcion = {
  id: number;
  nombre: string;
  /** "Herramientas › Manuales". */
  ruta: string;
  padreId: number | null;
};
