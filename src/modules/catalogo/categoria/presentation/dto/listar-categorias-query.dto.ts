import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';

export class ListarCategoriaQueryDto extends PaginacionQueryDto {
  /** Solo activas (true) o inactivas (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activa?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenCategoria)
  sortBy?: OrdenCategoria;
}
