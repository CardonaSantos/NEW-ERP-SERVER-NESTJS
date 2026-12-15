import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearEtiquetaDto {
  /** Nombre de la etiqueta. */
  @Transform(recortar)
  @IsString()
  @Length(1, 60)
  nombre!: string;
}
