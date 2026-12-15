import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';

export class ListarProductoQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Solo de esta categoría. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoriaId?: number;

  /** Solo de esta marca. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  marcaId?: number;

  /** BIEN, SERVICIO o KIT. */
  @IsOptional()
  @IsEnum(TipoProducto)
  tipo?: TipoProducto;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenProducto)
  sortBy?: OrdenProducto;
}
