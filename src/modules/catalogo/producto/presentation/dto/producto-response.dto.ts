import { ArchivoVista } from '../../../archivo-vista';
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
  /** Foto para tablas y tarjetas; null si el producto no tiene. */
  imagenPrincipal!: ArchivoVista | null;
}

export class ImagenProductoResponseDto {
  id!: number;
  archivoId!: string;
  varianteId!: number | null;
  orden!: number;
  esPrincipal!: boolean;
  altTexto!: string | null;
  archivo!: ArchivoVista | null;
}

export class VarianteCodigoResponseDto {
  codigo!: string;
  tipo!: TipoCodigo;
  unidadId!: number | null;
}

export class VarianteValorResponseDto {
  atributoId!: number;
  atributo!: string;
  valorId!: number;
  valor!: string;
  codigoColor!: string | null;
}

export class UnidadAlternaResponseDto {
  unidad!: UnidadResponseDto;
  factor!: number;
}

export class AtributoDelProductoResponseDto {
  id!: number;
  nombre!: string;
  orden!: number;
}

export class ComponenteResponseDto {
  varianteId!: number;
  productoId!: number;
  sku!: string;
  nombre!: string;
  unidad!: { id: number; codigo: string } | null;
  cantidad!: number;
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
  valores!: VarianteValorResponseDto[];
}

export class ProductoDetalleResponseDto extends ProductoResponseDto {
  creadoPor!: NombradoResponseDto | null;
  imagenes!: ImagenProductoResponseDto[];
  etiquetas!: NombradoResponseDto[];
  unidadesAlternas!: UnidadAlternaResponseDto[];
  atributos!: AtributoDelProductoResponseDto[];
  componentes!: ComponenteResponseDto[];
  variantes!: VarianteResponseDto[];
}
