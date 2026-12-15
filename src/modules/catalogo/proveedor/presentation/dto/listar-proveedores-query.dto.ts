import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

export class ListarProveedorQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Columna de orden. Por defecto razonSocial. */
  @IsOptional()
  @IsEnum(OrdenProveedor)
  sortBy?: OrdenProveedor;
}
