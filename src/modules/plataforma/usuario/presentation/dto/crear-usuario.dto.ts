import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { AsignacionSucursalDto } from './asignacion-sucursal.dto';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearUsuarioDto {
  /** Correo con el que entrará. Se guarda en minúsculas. */
  @Transform(recortar)
  @IsEmail()
  @MaxLength(254)
  correo!: string;

  /** Nombre para mostrar en el menú y la bitácora. */
  @Transform(recortar)
  @IsString()
  @Length(1, 120)
  nombre!: string;

  /** Nombres de la persona. */
  @Transform(recortar)
  @IsString()
  @Length(1, 100)
  nombres!: string;

  /** Apellidos de la persona. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(100)
  apellidos?: string | null;

  /** Teléfono de contacto. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  telefono?: string | null;

  /** Cargo visible (Cajero, Encargado de bodega…). */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(80)
  puesto?: string | null;

  /** Contraseña temporal (8 a 128). El usuario la cambia en su primer ingreso. */
  @IsString()
  @Length(8, 128)
  contrasenaTemporal!: string;

  /** Sucursales con el rol de cada una (al menos una). */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => AsignacionSucursalDto)
  asignaciones!: AsignacionSucursalDto[];
}
