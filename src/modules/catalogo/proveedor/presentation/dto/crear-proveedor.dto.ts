import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearProveedorDto {
  /** NIT; obligatorio si el proveedor es local. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(20)
  nit?: string | null;

  /** Razón social. */
  @Transform(recortar)
  @IsString()
  @Length(1, 200)
  razonSocial!: string;

  /** Nombre comercial. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(200)
  nombreComercial?: string | null;

  /** Proveedor del extranjero (sin NIT). */
  @IsOptional()
  @IsBoolean()
  esExtranjero?: boolean;

  /** País; obligatorio si es extranjero. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(80)
  pais?: string | null;

  /** Identificación fiscal del proveedor extranjero. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(40)
  idTributarioExterno?: string | null;

  /** Código del catálogo de afiliaciones (GEN, PEQ, EXE). */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(10)
  afiliacionIvaCodigo?: string | null;

  /** Código del catálogo de regímenes. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(40)
  regimenIsrCodigo?: string | null;

  /** Correo. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Transform(recortar)
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;

  /** Teléfono. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  telefono?: string | null;

  /** Dirección. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(300)
  direccion?: string | null;
}
