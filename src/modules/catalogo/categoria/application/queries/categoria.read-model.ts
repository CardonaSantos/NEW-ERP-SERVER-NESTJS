import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';

export type CategoriaFiltros = Paginacion & {
  search: string | null;
  activa: boolean | null;
  sortBy: OrdenCategoria;
  sortDir: DireccionOrden;
};

export type CategoriaDetalle = {
  id: number;
  padreId: number | null;
  nombre: string;
  slug: string;
  descripcion: string | null;
  orden: number;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};
