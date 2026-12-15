import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenUnidad } from '../../domain/enums/orden-unidad.enum';

export type UnidadFiltros = Paginacion & {
  search: string | null;
  activa: boolean | null;
  sortBy: OrdenUnidad;
  sortDir: DireccionOrden;
};

export type UnidadDetalle = {
  id: number;
  codigo: string;
  nombre: string;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

/** Un elemento de un select. */
export type UnidadOpcion = {
  id: number;
  codigo: string;
  nombre: string;
};
