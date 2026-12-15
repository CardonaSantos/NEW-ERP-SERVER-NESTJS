import { TipoCodigo } from '../../domain/enums/tipo-codigo.enum';
import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
export class NombradoResponseDto {
  id!: number;
  nombre!: string;
}

export class UnidadResponseDto {
  id!: number;
  codigo!: string;
  nombre!: string;
}

export class ProductoResponseDto {
  id!: number;
  nombre!: string;
  descripcion!: string | null;
  tipo!: TipoProducto;
  categoriaId!: number;
  categoria!: NombradoResponseDto;
  marcaId!: number | null;
  marca!: NombradoResponseDto | null;
  unidadBaseId!: number;
  unidadBase!: UnidadResponseDto;
  skuPrincipal!: string | null;
  totalVariantes!: number;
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

export class VarianteCodigoResponseDto {
  codigo!: string;
  tipo!: TipoCodigo;
  unidadId!: number | null;
}

export class VarianteResponseDto {
  id!: number;
  sku!: string;
  nombre!: string | null;
  esPredeterminada!: boolean;
  pesoGramos!: number | null;
  largoCm!: number | null;
  anchoCm!: number | null;
  altoCm!: number | null;
  orden!: number;
  activa!: boolean;
  codigos!: VarianteCodigoResponseDto[];
}

export class ProductoDetalleResponseDto extends ProductoResponseDto {
  creadoPor!: NombradoResponseDto | null;
  variantes!: VarianteResponseDto[];
}
