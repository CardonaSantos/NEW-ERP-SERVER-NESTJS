import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { CodigoVarianteDto } from './crear-producto.dto';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearVarianteDto {
  /** SKU único de la variante. */
  @Transform(recortar)
  @IsString()
  @Length(1, 50)
  sku!: string;

  /** Combinación legible, por ejemplo "M / Negro". */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(150)
  nombre?: string | null;

  /** Peso en gramos. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  pesoGramos?: number | null;

  /** Largo en cm. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999999.99)
  largoCm?: number | null;

  /** Ancho en cm. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999999.99)
  anchoCm?: number | null;

  /** Alto en cm. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999999.99)
  altoCm?: number | null;

  /** Posición en las listas. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  orden?: number;

  /** Códigos de barras. En una edición reemplaza todos los anteriores. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CodigoVarianteDto)
  codigos?: CodigoVarianteDto[];
}

/** Solo los campos que cambian. */
export class ActualizarVarianteDto extends PartialType(CrearVarianteDto) {}
