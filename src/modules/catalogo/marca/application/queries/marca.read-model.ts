import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenMarca } from '../../domain/enums/orden-marca.enum';

export type MarcaFiltros = Paginacion & {
  search: string | null;
  activa: boolean | null;
  sortBy: OrdenMarca;
  sortDir: DireccionOrden;
};

export type MarcaDetalle = {
  id: number;
  nombre: string;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

/** Un elemento de un select. */
export type MarcaOpcion = {
  id: number;
  nombre: string;
};
