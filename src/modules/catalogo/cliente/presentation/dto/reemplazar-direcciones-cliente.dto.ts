import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class ClienteDireccionItemDto {
  /** Id de la fila que ya existe; sin id se crea una nueva. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  /** Nombre corto (Casa, Bodega). */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(60)
  alias?: string | null;

  /** Dirección. */
  @IsString()
  @MaxLength(300)
  direccion!: string;

  /** Departamento (GET /plataforma/geografia). */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  departamentoId?: number | null;

  /** Municipio del departamento. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  municipioId?: number | null;

  /** Punto de referencia. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(300)
  referencia?: string | null;

  /** Latitud. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-90)
  @Max(90)
  latitud?: number | null;

  /** Longitud. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-180)
  @Max(180)
  longitud?: number | null;

  /** Dirección principal. */
  @IsOptional()
  @IsBoolean()
  esPrincipal?: boolean;
}

export class ReemplazarDireccionesClienteDto {
  /** Lista completa: lo que no venga se elimina. */
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ClienteDireccionItemDto)
  items!: ClienteDireccionItemDto[];
}
