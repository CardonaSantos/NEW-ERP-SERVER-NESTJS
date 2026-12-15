import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';

export class ListarCategoriaQueryDto extends PaginacionQueryDto {
  /** Solo activas (true) o inactivas (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activa?: boolean;

  /** Solo las hijas directas de esta categoría. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  padreId?: number;

  /** Solo las de primer nivel. */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  raiz?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenCategoria)
  sortBy?: OrdenCategoria;
}
