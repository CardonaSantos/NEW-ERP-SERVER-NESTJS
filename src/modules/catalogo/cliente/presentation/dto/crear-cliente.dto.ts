import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearClienteDto {
  /** INDIVIDUAL o JURIDICA. */
  @IsOptional()
  @IsEnum(TipoPersona)
  tipoPersona?: TipoPersona;

  /** Nombre que reporta la SAT; va al DTE. */
  @Transform(recortar)
  @IsString()
  @Length(1, 200)
  nombre!: string;

  /** Nombre comercial. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(200)
  nombreComercial?: string | null;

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

  /** Grupo de clientes. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  grupoClienteId?: number | null;

  /** Es agente de retención de IVA. */
  @IsOptional()
  @IsBoolean()
  esAgenteRetenedor?: boolean;

  /** Notas internas. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(1000)
  notas?: string | null;
}
