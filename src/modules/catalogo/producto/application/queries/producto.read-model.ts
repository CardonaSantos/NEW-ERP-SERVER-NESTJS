import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';

export type ProductoFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenProducto;
  sortDir: DireccionOrden;
};

export type ProductoDetalle = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: TipoProducto;
  categoriaId: number;
  marcaId: number | null;
  unidadBaseId: number;
  manejaSerie: boolean;
  manejaLote: boolean;
  seVende: boolean;
  seCompra: boolean;
  garantiaDias: number | null;
  exentoIva: boolean;
  slug: string | null;
  activo: boolean;
  desactivadoEn: Date | null;
  creadoPorId: number | null;
  creadoEn: Date;
  actualizadoEn: Date;
};
