import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearSucursalDto {
  /** Código corto interno, visible en la UI (CENTRAL, XELA-01). */
  @Transform(recortar)
  @IsString()
  @Matches(/^[A-Za-z0-9][A-Za-z0-9-]{0,19}$/, {
    message: 'codigo admite letras, números y guiones (hasta 20)',
  })
  codigo!: string;

  /** Nombre de la sucursal. */
  @Transform(recortar)
  @IsString()
  @Length(1, 120)
  nombre!: string;

  /** Código de establecimiento que asigna la SAT (FEL). */
  @IsInt()
  @Min(1)
  codigoEstablecimientoSat!: number;

  /** Nombre comercial del establecimiento en el DTE, si difiere. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(200)
  nombreComercial?: string | null;

  /** Dirección del establecimiento. */
  @Transform(recortar)
  @IsString()
  @Length(1, 300)
  direccion!: string;

  /** Departamento (GET /plataforma/geografia). */
  @IsInt()
  @Min(1)
  departamentoId!: number;

  /** Municipio del departamento elegido. */
  @IsInt()
  @Min(1)
  municipioId!: number;

  /** 5 dígitos; por defecto 01001. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Matches(/^\d{5}$/, { message: 'codigoPostal debe tener 5 dígitos' })
  codigoPostal?: string | null;

  /** Teléfono de la sucursal. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(30)
  telefono?: string | null;
}
