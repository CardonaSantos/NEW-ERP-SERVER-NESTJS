import { Transform } from 'class-transformer';
import { IsString, Length, Matches } from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearUnidadDto {
  /** Texto corto de la línea del DTE (UNI, CAJA, LB). */
  @Transform(recortar)
  @IsString()
  @Matches(/^[A-Za-z0-9]{1,10}$/, {
    message: 'codigo admite letras y números (hasta 10)',
  })
  codigo!: string;

  /** Nombre de la unidad. */
  @Transform(recortar)
  @IsString()
  @Length(1, 60)
  nombre!: string;
}
