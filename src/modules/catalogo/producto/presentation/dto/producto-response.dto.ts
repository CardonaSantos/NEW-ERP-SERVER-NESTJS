import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
export class ProductoResponseDto {
  id!: number;
  nombre!: string;
  descripcion!: string | null;
  tipo!: TipoProducto;
  categoriaId!: number;
  marcaId!: number | null;
  unidadBaseId!: number;
  manejaSerie!: boolean;
  manejaLote!: boolean;
  seVende!: boolean;
  seCompra!: boolean;
  garantiaDias!: number | null;
  exentoIva!: boolean;
  slug!: string | null;
  activo!: boolean;
  desactivadoEn!: string | null;
  creadoPorId!: number | null;
  creadoEn!: string;
  actualizadoEn!: string;
}
