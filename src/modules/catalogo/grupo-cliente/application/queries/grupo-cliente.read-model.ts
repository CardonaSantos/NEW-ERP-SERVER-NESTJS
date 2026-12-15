import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenGrupoCliente } from '../../domain/enums/orden-grupo-cliente.enum';

export type GrupoClienteFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenGrupoCliente;
  sortDir: DireccionOrden;
};

export type GrupoClienteDetalle = {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

/** Un elemento de un select. */
export type GrupoClienteOpcion = {
  id: number;
  nombre: string;
};
