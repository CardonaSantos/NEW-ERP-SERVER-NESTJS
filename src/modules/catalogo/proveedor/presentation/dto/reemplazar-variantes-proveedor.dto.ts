import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class VarianteProveedorDto {
  /** Variante que surte el proveedor. */
  @IsInt()
  @Min(1)
  varianteId!: number;

  /** Código con que el proveedor llama a esta variante. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(60)
  codigoProveedor?: string | null;

  /** Es su proveedor principal. Una variante tiene un solo principal. */
  @IsOptional()
  @IsBoolean()
  esPrincipal?: boolean;
}

export class ReemplazarVariantesProveedorDto {
  /** Variantes que surte; reemplaza las anteriores. */
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => VarianteProveedorDto)
  variantes!: VarianteProveedorDto[];
}
