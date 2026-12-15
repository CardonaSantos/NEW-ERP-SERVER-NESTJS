import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearAtributoDto {
  /** Nombre del atributo (Talla, Color, Capacidad). */
  @Transform(recortar)
  @IsString()
  @Length(1, 60)
  nombre!: string;

  /** Posición en la matriz de variantes. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  orden?: number;
}
