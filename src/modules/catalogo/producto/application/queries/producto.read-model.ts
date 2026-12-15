import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import { TipoCodigo } from '../../domain/enums/tipo-codigo.enum';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';

export type ProductoFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  categoriaId: number | null;
  marcaId: number | null;
  tipo: TipoProducto | null;
  sortBy: OrdenProducto;
  sortDir: DireccionOrden;
};

export type ProductoResumen = {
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

export type VarianteCodigoLectura = {
  codigo: string;
  tipo: TipoCodigo;
  unidadId: number | null;
};

export type VarianteLectura = {
  id: number;
  sku: string;
  nombre: string | null;
  esPredeterminada: boolean;
  pesoGramos: number | null;
  largoCm: number | null;
  anchoCm: number | null;
  altoCm: number | null;
  orden: number;
  activa: boolean;
  codigos: VarianteCodigoLectura[];
};

export type ProductoDetalle = ProductoResumen & {
  variantes: VarianteLectura[];
};
