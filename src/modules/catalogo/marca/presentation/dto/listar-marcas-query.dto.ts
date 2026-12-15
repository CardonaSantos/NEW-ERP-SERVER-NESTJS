import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenMarca } from '../../domain/enums/orden-marca.enum';

export class ListarMarcaQueryDto extends PaginacionQueryDto {
  /** Solo activas (true) o inactivas (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activa?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenMarca)
  sortBy?: OrdenMarca;
}
