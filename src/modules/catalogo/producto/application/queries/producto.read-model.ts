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

export type NombradoLectura = { id: number; nombre: string };

export type UnidadLectura = { id: number; codigo: string; nombre: string };

export type ProductoResumen = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: TipoProducto;
  categoriaId: number;
  categoria: NombradoLectura;
  marcaId: number | null;
  marca: NombradoLectura | null;
  unidadBaseId: number;
  unidadBase: UnidadLectura;
  /** SKU de la variante predeterminada. */
  skuPrincipal: string | null;
  totalVariantes: number;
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
  /** Archivo de la imagen principal; la UI recibe `imagenPrincipal` ya resuelta. */
  imagenPrincipalArchivoId: string | null;
};

export type VarianteCodigoLectura = {
  codigo: string;
  tipo: TipoCodigo;
  unidadId: number | null;
};

export type VarianteValorLectura = {
  atributoId: number;
  atributo: string;
  valorId: number;
  valor: string;
  codigoColor: string | null;
};

export type UnidadAlternaLectura = {
  unidad: UnidadLectura;
  factor: number;
};

export type AtributoDelProductoLectura = {
  id: number;
  nombre: string;
  orden: number;
};

export type ComponenteLectura = {
  varianteId: number;
  productoId: number;
  sku: string;
  nombre: string;
  unidad: { id: number; codigo: string } | null;
  cantidad: number;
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
  valores: VarianteValorLectura[];
};

export type ImagenLectura = {
  id: number;
  archivoId: string;
  varianteId: number | null;
  orden: number;
  esPrincipal: boolean;
  altTexto: string | null;
};

export type ProductoDetalle = ProductoResumen & {
  imagenes: ImagenLectura[];
  creadoPor: NombradoLectura | null;
  etiquetas: NombradoLectura[];
  unidadesAlternas: UnidadAlternaLectura[];
  atributos: AtributoDelProductoLectura[];
  /** Solo en un kit. */
  componentes: ComponenteLectura[];
  variantes: VarianteLectura[];
};

/** Un producto en un select. */
export type ProductoOpcion = {
  id: number;
  nombre: string;
  skuPrincipal: string | null;
};

/** Una variante en un select o buscador (ventas, compras, ajustes). */
export type VarianteOpcion = {
  varianteId: number;
  productoId: number;
  sku: string;
  /** "Producto" o "Producto — variante". */
  nombre: string;
  esPredeterminada: boolean;
  unidadBase: { id: number; codigo: string };
  codigoBarras: string | null;
};
