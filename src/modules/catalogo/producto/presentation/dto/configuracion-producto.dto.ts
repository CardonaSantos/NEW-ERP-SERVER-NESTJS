import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class ReemplazarEtiquetasDto {
  /** Etiquetas del producto; reemplaza las anteriores. */
  @IsArray()
  @ArrayMaxSize(30)
  @IsInt({ each: true })
  @Min(1, { each: true })
  etiquetaIds!: number[];
}

export class UnidadAlternaDto {
  /** Unidad distinta de la base (caja, fardo, docena…). */
  @IsInt()
  @Min(1)
  unidadId!: number;

  /** Cuántas unidades base trae. */
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0.0001)
  @Max(99999999)
  factor!: number;
}

export class ReemplazarUnidadesDto {
  /** Unidades alternas; reemplaza las anteriores. */
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => UnidadAlternaDto)
  unidades!: UnidadAlternaDto[];
}

export class AtributoDelProductoDto {
  @IsInt()
  @Min(1)
  atributoId!: number;

  /** Posición en la matriz. Por defecto, la de la lista. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  orden?: number;
}

export class ReemplazarAtributosDto {
  /** Atributos que definen las variantes; reemplaza los anteriores. */
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => AtributoDelProductoDto)
  atributos!: AtributoDelProductoDto[];
}

export class ComponenteDto {
  /** Variante que forma parte del kit. */
  @IsInt()
  @Min(1)
  varianteId!: number;

  /** Unidad de la cantidad. Sin ella, la unidad base del componente. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  unidadId?: number | null;

  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0.0001)
  @Max(99999999)
  cantidad!: number;
}

export class ReemplazarComponentesDto {
  /** Componentes del kit; reemplaza los anteriores. */
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ComponenteDto)
  componentes!: ComponenteDto[];
}

export class DuplicarProductoDto {
  /** Nombre de la copia. Sin él, el original más " (copia)". */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(200)
  nombre?: string | null;

  /** SKU de la variante de la copia. Sin él se arma con el id. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(50)
  sku?: string | null;
}

export class ValorVarianteDto {
  @IsInt()
  @Min(1)
  atributoId!: number;

  @IsInt()
  @Min(1)
  atributoValorId!: number;
}

export class ReemplazarValoresVarianteDto {
  /** Un valor por atributo; reemplaza los anteriores. */
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ValorVarianteDto)
  valores!: ValorVarianteDto[];
}

export class EjeMatrizDto {
  @IsInt()
  @Min(1)
  atributoId!: number;

  /** Valores de ese atributo que se combinan. */
  @IsArray()
  @ArrayMaxSize(200)
  @IsInt({ each: true })
  @Min(1, { each: true })
  valorIds!: number[];
}

export class GenerarVariantesDto {
  /** Atributos y valores a combinar (por ejemplo talla × color). */
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => EjeMatrizDto)
  ejes!: EjeMatrizDto[];

  /** Base de los SKU nuevos. Sin ella, el SKU de la variante predeterminada. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  skuBase?: string | null;
}

export class GenerarVariantesResponseDto {
  creadas!: number;
  yaExistian!: number;
}

export class ImagenProductoDto {
  /** Archivo ya subido con `POST /api/archivos` (contexto PRODUCTO_IMAGEN). */
  @IsUUID()
  archivoId!: string;

  /** Si la foto es de una variante concreta; vacío si es del producto. */
  @IsOptional()
  @IsInt()
  @Min(1)
  varianteId?: number | null;

  /** Una sola puede serlo; si ninguna, lo es la primera. */
  @IsOptional()
  @IsBoolean()
  esPrincipal?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  altTexto?: string | null;
}

export class ReemplazarImagenesDto {
  /** La galería completa, en el orden en que se muestra; reemplaza la anterior. */
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ImagenProductoDto)
  imagenes!: ImagenProductoDto[];
}
