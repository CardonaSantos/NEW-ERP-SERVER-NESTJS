import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenEtiqueta } from '../../domain/enums/orden-etiqueta.enum';

export type EtiquetaFiltros = Paginacion & {
  search: string | null;
  sortBy: OrdenEtiqueta;
  sortDir: DireccionOrden;
};

export type EtiquetaDetalle = {
  id: number;
  nombre: string;
  creadoEn: Date;
  actualizadoEn: Date;
};

/** Un elemento de un select. */
export type EtiquetaOpcion = {
  id: number;
  nombre: string;
};
