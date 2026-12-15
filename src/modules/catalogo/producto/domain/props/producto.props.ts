import { TipoProducto } from '../enums/tipo-producto.enum';
export type ProductoProps = {
  id: number | null;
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

export type CrearProductoProps = {
  nombre: string;
  descripcion?: string | null;
  tipo?: TipoProducto;
  categoriaId: number;
  marcaId?: number | null;
  unidadBaseId: number;
  manejaSerie?: boolean;
  manejaLote?: boolean;
  seVende?: boolean;
  seCompra?: boolean;
  garantiaDias?: number | null;
  exentoIva?: boolean;
  slug?: string | null;
  creadoPorId?: number | null;
};

export type ActualizarProductoProps = Partial<CrearProductoProps>;
