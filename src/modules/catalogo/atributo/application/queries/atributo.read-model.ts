import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenAtributo } from '../../domain/enums/orden-atributo.enum';

export type AtributoFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenAtributo;
  sortDir: DireccionOrden;
};

export type AtributoResumen = {
  id: number;
  nombre: string;
  orden: number;
  activo: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type AtributoValorLectura = {
  id: number;
  valor: string;
  codigoColor: string | null;
  orden: number;
  activo: boolean;
};

export type AtributoDetalle = AtributoResumen & {
  valores: AtributoValorLectura[];
};
