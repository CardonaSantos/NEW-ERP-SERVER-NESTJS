import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { AmbienteFel } from '../../domain/enums/ambiente-fel.enum';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** Solo los campos que cambian. `null` borra un dato opcional. */
export class ActualizarEmpresaDto {
  /** Razón social ante la SAT. */
  @IsOptional()
  @Transform(recortar)
  @IsString()
  @Length(1, 200)
  razonSocial?: string;

  /** Nombre comercial que verá el cliente. */
  @IsOptional()
  @Transform(recortar)
  @IsString()
  @Length(1, 200)
  nombreComercial?: string;

  /** NIT del emisor, con o sin guion (1234567-K). */
  @IsOptional()
  @Transform(recortar)
  @IsString()
  @Length(2, 20)
  nit?: string;

  /** Código del catálogo de afiliación al IVA (GEN, PEQ…). */
  @IsOptional()
  @IsString()
  @MaxLength(30)
  afiliacionIvaCodigo?: string;

  /** Código del catálogo de régimen de ISR. */
  @IsOptional()
  @IsString()
  @MaxLength(40)
  regimenIsrCodigo?: string;

  /** Código del certificador FEL; null lo quita. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(40)
  felCertificadorCodigo?: string | null;

  /** Ambiente del certificador. */
  @IsOptional()
  @IsEnum(AmbienteFel)
  felAmbiente?: AmbienteFel;

  /** Dirección fiscal; null la quita. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(300)
  direccionFiscal?: string | null;

  /** Teléfono de contacto; null lo quita. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  telefono?: string | null;

  /** Correo de contacto; null lo quita. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsEmail()
  @MaxLength(254)
  correo?: string | null;
}
