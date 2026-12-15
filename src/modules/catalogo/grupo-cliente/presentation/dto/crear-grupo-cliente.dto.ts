import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearGrupoClienteDto {
  /** Nombre del grupo (Mayorista, Empleados). */
  @Transform(recortar)
  @IsString()
  @Length(1, 80)
  nombre!: string;

  /** Descripción opcional. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(300)
  descripcion?: string | null;
}
