import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearMarcaDto {
  /** Nombre de la marca. */
  @Transform(recortar)
  @IsString()
  @Length(1, 80)
  nombre!: string;
}
