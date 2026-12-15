import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenProducto } from '../../domain/enums/orden-producto.enum';

export class ListarProductoQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenProducto)
  sortBy?: OrdenProducto;
}
