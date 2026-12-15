import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

export class ListarProveedorQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Solo extranjeros (true) o locales (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  esExtranjero?: boolean;

  /** Código de afiliación al IVA (GEN, PEQ, EXE…). */
  @IsOptional()
  @IsString()
  @MaxLength(20)
  afiliacionIvaCodigo?: string;

  /** Columna de orden. Por defecto razonSocial. */
  @IsOptional()
  @IsEnum(OrdenProveedor)
  sortBy?: OrdenProveedor;
}
