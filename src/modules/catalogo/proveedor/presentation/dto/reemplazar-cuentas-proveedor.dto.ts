import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { MonedaCuenta } from '../../domain/enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../../domain/enums/tipo-cuenta-bancaria.enum';

export class ProveedorCuentaItemDto {
  /** Id de la fila que ya existe; sin id se crea una nueva. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  /** Nombre del banco. */
  @IsString()
  @MaxLength(80)
  banco!: string;

  /** Número de cuenta. */
  @IsString()
  @MaxLength(40)
  numero!: string;

  /** MONETARIA o AHORRO. */
  @IsOptional()
  @IsEnum(TipoCuentaBancaria)
  tipo?: TipoCuentaBancaria;

  /** GTQ o USD. */
  @IsOptional()
  @IsEnum(MonedaCuenta)
  moneda?: MonedaCuenta;

  /** Titular de la cuenta. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(120)
  titular?: string | null;

  /** Cuenta principal. */
  @IsOptional()
  @IsBoolean()
  esPrincipal?: boolean;

  /** Se puede usar para pagar. */
  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}

export class ReemplazarCuentasProveedorDto {
  /** Lista completa: lo que no venga se elimina. */
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ProveedorCuentaItemDto)
  items!: ProveedorCuentaItemDto[];
}
