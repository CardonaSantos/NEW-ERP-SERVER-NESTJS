import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearProductoDto {
  /** Nombre del producto. */
  @Transform(recortar)
  @IsString()
  @Length(1, 200)
  nombre!: string;

  /** Descripción. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  /** BIEN, SERVICIO o KIT. */
  @IsOptional()
  @IsEnum(TipoProducto)
  tipo?: TipoProducto;

  /** Categoría activa. */
  @IsInt()
  @Min(1)
  categoriaId!: number;

  /** Marca activa. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  marcaId?: number | null;

  /** Unidad en que se lleva el stock. */
  @IsInt()
  @Min(1)
  unidadBaseId!: number;

  /** Lleva número de serie. */
  @IsOptional()
  @IsBoolean()
  manejaSerie?: boolean;

  /** Lleva lote y vencimiento. */
  @IsOptional()
  @IsBoolean()
  manejaLote?: boolean;

  /** Puede aparecer en Ventas. */
  @IsOptional()
  @IsBoolean()
  seVende?: boolean;

  /** Puede comprarse en Compras. */
  @IsOptional()
  @IsBoolean()
  seCompra?: boolean;

  /** Días de garantía. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(0)
  @Max(3650)
  garantiaDias?: number | null;

  /** La línea del DTE sale exenta de IVA. */
  @IsOptional()
  @IsBoolean()
  exentoIva?: boolean;

  /** Texto para la URL de la tienda. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug admite minúsculas, números y guiones',
  })
  @MaxLength(120)
  slug?: string | null;
}
