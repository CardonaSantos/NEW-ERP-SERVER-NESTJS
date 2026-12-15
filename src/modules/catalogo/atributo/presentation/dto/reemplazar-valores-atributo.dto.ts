import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class AtributoValorItemDto {
  /** Id de la fila que ya existe; sin id se crea una nueva. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  /** Valor (M, Negro, 5 galones). */
  @IsString()
  @MaxLength(60)
  valor!: string;

  /** #RRGGBB para la muestra de color. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'codigoColor debe ser #RRGGBB' })
  codigoColor?: string | null;

  /** Posición dentro del atributo. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  orden?: number;

  /** Se puede elegir en variantes nuevas. */
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class ReemplazarValoresAtributoDto {
  /** Lista completa: lo que no venga se elimina. */
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => AtributoValorItemDto)
  items!: AtributoValorItemDto[];
}
