import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** `modulo.recurso.accion`, mismo formato que exige la BD. */
export const CLAVE_PERMISO = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){2,}$/;

export class CrearRolDto {
  /** Nombre único del rol (Cajero, Supervisor…). */
  @Transform(recortar)
  @IsString()
  @Length(1, 60)
  nombre!: string;

  /** Para qué sirve el rol. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(300)
  descripcion?: string | null;

  /** Claves de permiso del rol (GET /plataforma/permisos). */
  @IsArray()
  @ArrayMaxSize(500)
  @Matches(CLAVE_PERMISO, {
    each: true,
    message: 'permisos tiene una clave mal formada',
  })
  permisos!: string[];
}
