import { Transform } from 'class-transformer';
import {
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

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearCategoriaDto {
  /** Categoría padre; vacío para una categoría raíz. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  padreId?: number | null;

  /** Nombre de la categoría; único entre hermanas. */
  @Transform(recortar)
  @IsString()
  @Length(1, 80)
  nombre!: string;

  /** Texto para la URL de la tienda; si falta sale del nombre. */
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug admite minúsculas, números y guiones',
  })
  @MaxLength(120)
  slug?: string;

  /** Descripción opcional. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(500)
  descripcion?: string | null;

  /** Posición entre hermanas, de menor a mayor. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  orden?: number;
}
